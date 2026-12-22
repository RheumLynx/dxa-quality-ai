import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import {
  Button,
  Card,
  Check,
  Choice,
  Field,
  Grid,
  Link,
  Notice,
  Title,
  colors,
} from "./src/components/ui";
import { ImageViewer } from "./src/components/ImageViewer";
import {
  criteriaFor,
  GLOBAL_LABELS,
  LABEL_LABELS,
  ORIGIN_LABELS,
  READING_LABELS,
  REGION_LABELS,
  ROI_LABELS,
  SEVERITY_LABELS,
  SIDE_LABELS,
} from "./src/domain/catalog";
import {
  changeRegion,
  createReview,
  replaceImage,
  reviewProgress,
  reviewWarnings,
  validateReview,
} from "./src/domain/review";
import type { Box, Finding, Region, Review } from "./src/domain/types";
import { cleanupImage } from "./src/services/cleanupImage";
import { exportJson, exportPdf } from "./src/services/exportFiles";
import { getModelStatus } from "./src/services/inference";
import { pickImage } from "./src/services/pickImage";
import { buildDatasetRecord, buildReport } from "./src/services/report";

const STEP_NAMES = ["Imagen", "Revisión", "Informe"];

function DXAQualityApp() {
  const [screen, setScreen] = useState(0);
  const [review, setReview] = useState(createReview);
  const [criterionIndex, setCriterionIndex] = useState(0);
  const [drawing, setDrawing] = useState(false);
  const [touchActive, setTouchActive] = useState(false);
  const [busy, setBusy] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [resetPending, setResetPending] = useState(false);
  const [requestedRegion, setRequestedRegion] = useState<Region | null>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const criteria = useMemo(() => criteriaFor(review.region), [review.region]);
  const selected = criteria[Math.min(criterionIndex, criteria.length - 1)];
  const finding = review.findings.find((f) => f.criterionId === selected.id)!;
  const progress = reviewProgress(review);
  const warnings = reviewWarnings(review);
  const model = getModelStatus();

  function patch<K extends keyof Review>(key: K, value: Review[K]) {
    setReview((old) => ({ ...old, [key]: value }));
  }
  function editFinding<K extends keyof Finding>(key: K, value: Finding[K]) {
    setReview((old) => ({
      ...old,
      findings: old.findings.map((f) =>
        f.criterionId === selected.id
          ? {
              ...f,
              [key]: value,
              ...(key === "label" && value === "not_applicable"
                ? { severity: "unreviewed" as const }
                : {}),
            }
          : f,
      ),
    }));
  }
  const addBox = useCallback(
    (box: Box) => setReview((old) => ({ ...old, boxes: [...old.boxes, box] })),
    [],
  );
  function go(next: number) {
    setScreen(next);
    setDrawing(false);
    setTouchActive(false);
    setErrors([]);
    setResetPending(false);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }
  // Los avisos se muestran al principio de la página: hay que llevar allí la vista.
  function showErrors(issues: string[]) {
    setErrors(issues);
    scroll.current?.scrollTo({ y: 0, animated: true });
  }
  function askReset() {
    setResetPending(true);
    scroll.current?.scrollTo({ y: 0, animated: true });
  }
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (screen > 1) go(screen - 1);
      else if (screen === 1) askReset();
      else return false;
      return true;
    });
    return () => sub.remove();
  }, [screen]);
  function reset() {
    cleanupImage(review.image);
    setReview(createReview());
    setCriterionIndex(0);
    setRequestedRegion(null);
    go(0);
  }
  function selectRegion(region: Region) {
    if (region === review.region) return;
    if (
      review.boxes.length ||
      review.globalLabel !== "pending" ||
      review.findings.some((f) => f.label !== "unreviewed")
    ) {
      setRequestedRegion(region);
      return;
    }
    setReview((old) => changeRegion(old, region));
    setCriterionIndex(0);
  }
  async function importImage() {
    setBusy("image");
    setErrors([]);
    try {
      const image = await pickImage();
      if (image) {
        cleanupImage(review.image);
        setReview((old) => replaceImage(old, image));
        setCriterionIndex(0);
      }
    } catch (error) {
      showErrors([
        error instanceof Error
          ? error.message
          : "No se ha podido abrir la imagen.",
      ]);
    } finally {
      setBusy("");
    }
  }
  function next() {
    const issues = validateReview(review, screen === 2);
    if (issues.length) {
      showErrors(issues);
      return;
    }
    go(screen + 1);
  }
  async function save(kind: "pdf" | "json") {
    setBusy(kind);
    setErrors([]);
    try {
      if (kind === "pdf") await exportPdf(buildReport(review));
      else
        await exportJson(
          `DXA_${review.imageCode}_${review.reviewerCode}.json`,
          buildDatasetRecord(review),
        );
    } catch (error) {
      showErrors([
        error instanceof Error
          ? error.message
          : "No se ha podido exportar el archivo.",
      ]);
    } finally {
      setBusy("");
    }
  }

  return (
    <SafeAreaView style={s.safe} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <View style={s.topBar}>
        <View style={s.brand}>
          <View style={s.logo}>
            <Text style={s.logoText}>dxa</Text>
          </View>
          <View>
            <Text style={s.brandTitle}>
              DXA-QUALITY <Text style={{ color: colors.teal }}>AI</Text>
            </Text>
            <Text style={s.brandCaption}>CONTROL DE CALIDAD TÉCNICA</Text>
          </View>
        </View>
        <View style={s.badge}>
          <Text style={s.badgeText}>ALFA 0.1</Text>
        </View>
      </View>
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          ref={scroll}
          scrollEnabled={!touchActive}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={s.scroll}
        >
          <View style={s.content}>
            {screen === 0 ? (
              <>
                <View style={s.hero}>
                  <View style={s.tag}>
                    <Text style={s.tagText}>
                      PROYECTO DXA JEFA · PRUEBA DE CONCEPTO
                    </Text>
                  </View>
                  <Text style={s.heroTitle}>
                    Una segunda mirada{"\n"}a la calidad DXA.
                  </Text>
                  <Text style={s.heroBody}>
                    Reúne la imagen, la revisión técnica y las áreas que
                    necesitan atención en un informe estructurado.
                  </Text>
                  <View style={s.heroChips}>
                    <Text style={s.heroChip}>COLUMNA LUMBAR</Text>
                    <Text style={s.heroChip}>CADERA</Text>
                  </View>
                </View>
                <Card>
                  <Title
                    title="De la captura al informe"
                    hint="Una herramienta para preparar la revisión experta y el desarrollo del futuro modelo de visión artificial."
                  />
                  {[
                    [
                      "01",
                      "Selecciona la imagen",
                      "Captura digital PNG o JPEG, con los identificadores retirados.",
                    ],
                    [
                      "02",
                      "Revisa y señala",
                      "Etiqueta los criterios técnicos y marca las zonas de interés.",
                    ],
                    [
                      "03",
                      "Exporta la revisión",
                      "Informe PDF y etiquetas JSON con coordenadas normalizadas.",
                    ],
                  ].map(([number, title, detail]) => (
                    <View key={number} style={s.homeRow}>
                      <Text style={s.homeNumber}>{number}</Text>
                      <View style={s.flex}>
                        <Text style={s.homeRowTitle}>{title}</Text>
                        <Text style={s.homeRowText}>{detail}</Text>
                      </View>
                    </View>
                  ))}
                  <Button
                    testID="new-review"
                    label="Iniciar revisión de prueba"
                    onPress={() => go(1)}
                  />
                </Card>
                <Notice warm>
                  {model.reason} La aplicación no acepta automáticamente una
                  exploración.
                </Notice>
                <Text style={s.privacy}>
                  Procesamiento local. Sin envíos automáticos a servicios de IA.
                  Utiliza imágenes de prueba o capturas anonimizadas
                  autorizadas.
                </Text>
              </>
            ) : (
              <>
                <View style={s.headingRow}>
                  <Text style={s.eyebrow}>SESIÓN DE REVISIÓN MANUAL</Text>
                  <Link label="Nueva revisión" onPress={askReset} />
                </View>
                {resetPending ? (
                  <Card>
                    <Title
                      title="¿Empezar una nueva revisión?"
                      hint="Se retirarán la captura y las etiquetas de esta sesión. Las copias que hayas exportado se conservarán."
                    />
                    <Grid>
                      <Button
                        label="Borrar sesión y volver"
                        secondary
                        onPress={reset}
                      />
                      <Link
                        label="Seguir revisando"
                        onPress={() => setResetPending(false)}
                      />
                    </Grid>
                  </Card>
                ) : null}
                <View style={s.steps}>
                  {STEP_NAMES.map((title, index) => (
                    <View key={title} style={s.stepItem}>
                      <View
                        style={[
                          s.stepBar,
                          screen >= index + 1 && {
                            backgroundColor: colors.teal,
                          },
                        ]}
                      />
                      <Text
                        style={[
                          s.stepText,
                          screen === index + 1 && {
                            color: colors.teal,
                            fontWeight: "700",
                          },
                        ]}
                      >
                        {index + 1} · {title}
                      </Text>
                    </View>
                  ))}
                </View>
                <Text style={s.pageEyebrow}>PASO {screen} DE 3</Text>
                <Text accessibilityRole="header" style={s.pageTitle}>
                  {STEP_NAMES[screen - 1]}
                </Text>
                {errors.length ? (
                  <Notice warm>{errors.join("\n")}</Notice>
                ) : null}

                {screen === 1 ? (
                  <>
                    <Card>
                      <Title
                        title="Captura de la exploración"
                        hint="Prioriza la exportación o captura digital directa. Esta versión no importa DICOM ni PDF y no anonimiza texto incrustado."
                      />
                      <Choice
                        label="Región anatómica"
                        value={review.region}
                        options={REGION_LABELS}
                        onChange={selectRegion}
                      />
                      {requestedRegion ? (
                        <Notice warm>
                          Cambiar de región borrará el dictamen, las etiquetas y
                          las marcas de la revisión actual.
                        </Notice>
                      ) : null}
                      {requestedRegion ? (
                        <Grid>
                          <Button
                            label="Cambiar región y borrar etiquetas"
                            secondary
                            onPress={() => {
                              setReview((old) =>
                                changeRegion(old, requestedRegion),
                              );
                              setRequestedRegion(null);
                              setCriterionIndex(0);
                            }}
                          />
                          <Link
                            label="Mantener región"
                            onPress={() => setRequestedRegion(null)}
                          />
                        </Grid>
                      ) : null}
                      {review.region === "hip" ? (
                        <Choice
                          label="Lateralidad"
                          value={review.laterality}
                          options={SIDE_LABELS}
                          onChange={(v) => patch("laterality", v)}
                        />
                      ) : null}
                      <Choice
                        label="Origen de la captura"
                        value={review.captureOrigin}
                        options={ORIGIN_LABELS}
                        onChange={(v) => patch("captureOrigin", v)}
                      />
                      {review.captureOrigin === "monitor_photo" ? (
                        <Notice warm>
                          El proyecto prioriza capturas digitales. La fotografía
                          de monitor se registrará por separado para su análisis
                          posterior.
                        </Notice>
                      ) : null}
                      {review.image ? (
                        <ImageViewer
                          image={review.image}
                          boxes={review.boxes}
                        />
                      ) : (
                        <View style={s.uploadPlaceholder}>
                          <View style={s.uploadIcon}>
                            <Text style={s.uploadPlus}>+</Text>
                          </View>
                          <Text style={s.uploadTitle}>
                            Añade una captura DXA
                          </Text>
                          <Text style={s.uploadHint}>
                            PNG o JPEG · hasta 20 MB y 16 MP
                          </Text>
                        </View>
                      )}
                      {review.image ? (
                        <Text style={s.helper}>
                          Cambiar la imagen borra sus etiquetas, marcas,
                          dictamen, códigos de estudio, paciente e imagen y
                          datos técnicos. Se conservan la región y el evaluador.
                        </Text>
                      ) : null}
                      <Button
                        testID="pick-image"
                        label={
                          busy === "image"
                            ? "Preparando imagen…"
                            : review.image
                              ? "Seleccionar otra imagen"
                              : "Seleccionar captura"
                        }
                        secondary
                        onPress={importImage}
                        disabled={!!busy}
                      />
                      <Check
                        testID="confirm-image"
                        label="He retirado los identificadores visibles y tengo autorización para utilizar esta imagen en la prueba."
                        checked={review.deidentifiedConfirmed}
                        onChange={(v) => patch("deidentifiedConfirmed", v)}
                      />
                    </Card>
                    <Card>
                      <Title
                        title="Identificación del estudio"
                        hint="Usa códigos de investigación. El mismo código de paciente permitirá agrupar sus imágenes en un único subconjunto durante el desarrollo futuro."
                      />
                      <Grid>
                        <Field
                          label="Código de estudio *"
                          value={review.studyCode}
                          onChange={(v) => patch("studyCode", v)}
                          placeholder="EST_001"
                          maxLength={48}
                          testID="study-code"
                        />
                        <Field
                          label="Código agrupador de paciente *"
                          value={review.patientCode}
                          onChange={(v) => patch("patientCode", v)}
                          placeholder="P_001"
                          maxLength={48}
                          testID="patient-code"
                        />
                        <Field
                          label="Código de imagen *"
                          value={review.imageCode}
                          onChange={(v) => patch("imageCode", v)}
                          placeholder="IMG_001_CAD"
                          maxLength={48}
                          testID="image-code"
                        />
                        <Field
                          label="Código de evaluador *"
                          value={review.reviewerCode}
                          onChange={(v) => patch("reviewerCode", v)}
                          placeholder="R_01"
                          maxLength={48}
                          testID="reviewer-code"
                        />
                      </Grid>
                      <Choice
                        label="Tipo de lectura"
                        value={review.reading}
                        options={READING_LABELS}
                        onChange={(v) => patch("reading", v)}
                      />
                      <Notice>
                        Esta app local recoge una lectura por sesión. La gestión
                        de dos lecturas independientes y ciegas y su consenso
                        requiere el módulo de datos posterior.
                      </Notice>
                    </Card>
                    <Card>
                      <Title
                        title="Datos técnicos disponibles"
                        hint="Son opcionales; registra únicamente información del equipo y de la captura."
                      />
                      <Grid>
                        <Field
                          label="Fabricante"
                          value={review.manufacturer}
                          onChange={(v) => patch("manufacturer", v)}
                          placeholder="Sin especificar"
                        />
                        <Field
                          label="Modelo de equipo"
                          value={review.equipmentModel}
                          onChange={(v) => patch("equipmentModel", v)}
                          placeholder="Sin especificar"
                        />
                        <Field
                          label="Software / versión"
                          value={review.software}
                          onChange={(v) => patch("software", v)}
                          placeholder="Sin especificar"
                        />
                      </Grid>
                      <Choice
                        label="¿Se ven las ROI en la captura?"
                        value={review.roiVisible}
                        options={ROI_LABELS}
                        onChange={(v) => patch("roiVisible", v)}
                      />
                    </Card>
                  </>
                ) : null}

                {screen === 2 && review.image ? (
                  <>
                    <Notice>{model.reason}</Notice>
                    <Card>
                      <Title
                        title={`${REGION_LABELS[review.region]} · ${review.imageCode}`}
                        hint="Las marcas son anotaciones manuales del evaluador. No son cajas detectadas por IA."
                      />
                      <ImageViewer
                        image={review.image}
                        boxes={review.boxes}
                        criterionId={selected.id}
                        drawing={drawing}
                        onAddBox={addBox}
                        onTouchActive={setTouchActive}
                      />
                      <Button
                        testID="toggle-drawing"
                        label={
                          drawing
                            ? "Terminar de marcar"
                            : "Marcar área del criterio seleccionado"
                        }
                        secondary
                        onPress={() => setDrawing((v) => !v)}
                      />
                      {review.boxes.map((box, index) => (
                        <View key={box.id} style={s.annotationRow}>
                          <Text style={s.annotationText}>
                            {index + 1}.{" "}
                            {
                              criteria.find((c) => c.id === box.criterionId)
                                ?.title
                            }
                          </Text>
                          <Link
                            label={`Eliminar marca ${index + 1}`}
                            onPress={() =>
                              patch(
                                "boxes",
                                review.boxes.filter((b) => b.id !== box.id),
                              )
                            }
                          />
                        </View>
                      ))}
                    </Card>
                    <Card>
                      <View style={s.between}>
                        <Text style={s.panelTitle}>Ficha técnica</Text>
                        <Text style={s.pill}>
                          {progress.reviewed} / {progress.total} revisados
                        </Text>
                      </View>
                      <View style={s.criterionNav}>
                        {criteria.map((criterion, index) => (
                          <Pressable
                            key={criterion.id}
                            accessibilityRole="button"
                            accessibilityLabel={`Criterio ${index + 1}: ${criterion.title}`}
                            accessibilityState={{
                              selected: index === criterionIndex,
                            }}
                            onPress={() => {
                              setCriterionIndex(index);
                              setDrawing(false);
                            }}
                            style={[
                              s.criterionNumber,
                              index === criterionIndex && s.criterionSelected,
                              review.findings[index].label !== "unreviewed" &&
                                index !== criterionIndex && {
                                  backgroundColor: colors.pale,
                                },
                            ]}
                          >
                            <Text
                              style={[
                                s.criterionNumberText,
                                index === criterionIndex && {
                                  color: colors.white,
                                },
                              ]}
                            >
                              {index + 1}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                      <Text style={s.domain}>
                        {selected.domain.toUpperCase()}
                      </Text>
                      <Title
                        title={selected.title}
                        hint={`Criterio ${criterionIndex + 1} de ${criteria.length} · catálogo inicial del apartado 3.3 del proyecto.`}
                      />
                      {selected.id === "hip_trochanter" ||
                      selected.id === "hip_rotation" ? (
                        <Notice>
                          El proyecto considera estos signos como indicadores
                          complementarios; no establece una regla aislada para
                          aceptar o rechazar la exploración.
                        </Notice>
                      ) : null}
                      <Choice
                        label="Calidad del criterio"
                        value={finding.label}
                        options={LABEL_LABELS}
                        onChange={(v) => editFinding("label", v)}
                      />
                      {finding.label !== "not_applicable" ? (
                        <Choice
                          label="Relevancia según el evaluador"
                          value={finding.severity}
                          options={SEVERITY_LABELS}
                          onChange={(v) => editFinding("severity", v)}
                          hint="Las definiciones operativas deberán consensuarse antes del etiquetado de investigación."
                        />
                      ) : null}
                      <Field
                        label="Comentario del criterio"
                        value={finding.comment}
                        onChange={(v) => editFinding("comment", v)}
                        placeholder="Describe el hallazgo o por qué no puede valorarse. No introduzcas datos identificativos."
                        multiline
                        maxLength={500}
                        testID="finding-comment"
                      />
                      <View style={s.between}>
                        <Button
                          secondary
                          label="Criterio anterior"
                          disabled={criterionIndex === 0}
                          onPress={() => {
                            setCriterionIndex((v) => v - 1);
                            setDrawing(false);
                          }}
                        />
                        <Button
                          secondary
                          label="Criterio siguiente"
                          disabled={criterionIndex === criteria.length - 1}
                          onPress={() => {
                            setCriterionIndex((v) => v + 1);
                            setDrawing(false);
                          }}
                        />
                      </View>
                    </Card>
                    <Card>
                      <Title
                        title="Dictamen global del experto"
                        hint="Elige el resultado de tu revisión. La aplicación no lo deduce de las etiquetas y no acepta automáticamente la exploración."
                      />
                      <Choice
                        label="Calidad técnica global"
                        value={review.globalLabel}
                        options={GLOBAL_LABELS}
                        onChange={(v) => patch("globalLabel", v)}
                      />
                      <Field
                        label="Explicación e indicación de revisión"
                        value={review.rationale}
                        onChange={(v) => patch("rationale", v)}
                        placeholder="Registra tu valoración y los aspectos que debe revisar el profesional."
                        multiline
                        maxLength={1000}
                        testID="global-rationale"
                      />
                      <Notice warm>
                        Sin exclusiones vertebrales automáticas. Los hallazgos
                        que requieren interpretación anatómica o clínica
                        permanecen sujetos a revisión profesional.
                      </Notice>
                    </Card>
                  </>
                ) : null}

                {screen === 3 && review.image ? (
                  <>
                    <View style={s.resultHero}>
                      <Text style={s.resultEyebrow}>
                        DICTAMEN MANUAL DEL EXPERTO
                      </Text>
                      <Text style={s.resultTitle}>
                        {GLOBAL_LABELS[review.globalLabel]}
                      </Text>
                      <Text style={s.resultText}>
                        {REGION_LABELS[review.region]} · {review.imageCode}
                      </Text>
                      <Text style={s.resultState}>
                        {progress.complete
                          ? "Ficha completa"
                          : "Ficha en borrador: hay etiquetas o relevancias pendientes"}
                      </Text>
                    </View>
                    <Notice warm>
                      Revisión profesional obligatoria. Modelo de IA pendiente:
                      no se ha realizado un análisis automático de esta imagen.
                    </Notice>
                    {warnings.length ? (
                      <Notice warm>
                        {[
                          "Comprueba la coherencia de la ficha antes de exportar. Estos avisos no cambian tu valoración:",
                          ...warnings.map((w) => `• ${w}`),
                        ].join("\n")}
                      </Notice>
                    ) : null}
                    <Card>
                      <Title title="Captura revisada" />
                      <ImageViewer image={review.image} boxes={review.boxes} />
                      <Text style={s.body}>
                        {review.rationale ||
                          "El evaluador no ha añadido una explicación global."}
                      </Text>
                    </Card>
                    <Card>
                      <Title
                        title="Resumen por criterio"
                        hint="Toca un criterio para volver a editar su evaluación."
                      />
                      {review.findings.map((item, index) => (
                        <Pressable
                          key={item.criterionId}
                          accessibilityRole="button"
                          onPress={() => {
                            setCriterionIndex(index);
                            go(2);
                          }}
                          style={s.summaryRow}
                        >
                          <Text style={s.summaryTitle}>
                            {criteria[index].title}
                          </Text>
                          <Text
                            style={[
                              s.summaryLabel,
                              item.label === "defective" && {
                                color: colors.amber,
                              },
                            ]}
                          >
                            {LABEL_LABELS[item.label]}
                          </Text>
                          <Text style={s.summarySeverity}>
                            {SEVERITY_LABELS[item.severity]}
                          </Text>
                          {item.comment ? (
                            <Text style={s.summaryComment}>{item.comment}</Text>
                          ) : null}
                        </Pressable>
                      ))}
                    </Card>
                    <Card>
                      <Title
                        title="Exportar la revisión"
                        hint="El PDF incluye la captura, las marcas y la ficha. El JSON contiene códigos, etiquetas y coordenadas; no contiene los píxeles, rutas locales ni el nombre original del archivo."
                      />
                      <View style={s.exportButtons}>
                        <Button
                          testID="export-pdf"
                          label={
                            busy === "pdf"
                              ? "Preparando PDF…"
                              : "Exportar informe PDF"
                          }
                          onPress={() => save("pdf")}
                          disabled={!!busy}
                        />
                        <Button
                          testID="export-json"
                          secondary
                          label={
                            busy === "json"
                              ? "Preparando etiquetas…"
                              : "Exportar etiquetas JSON"
                          }
                          onPress={() => save("json")}
                          disabled={!!busy}
                        />
                      </View>
                    </Card>
                    <Notice>
                      Catálogo inicial pendiente de consenso. La revisión local
                      no equivale a una referencia experta consensuada ni a un
                      modelo validado.
                    </Notice>
                  </>
                ) : null}
                <View style={s.navigation}>
                  <Button
                    label="Anterior"
                    secondary
                    onPress={() => (screen === 1 ? askReset() : go(screen - 1))}
                  />
                  {screen < 3 ? (
                    <Button
                      testID="next-step"
                      label={screen === 1 ? "Revisar captura" : "Ver informe"}
                      onPress={next}
                      disabled={!!busy || !!requestedRegion}
                    />
                  ) : (
                    <Link label="Editar revisión" onPress={() => go(2)} />
                  )}
                </View>
                <Text style={s.privacy}>
                  Solo investigación · Procesamiento local · Sin decisiones
                  clínicas autónomas
                </Text>
              </>
            )}
            <View style={s.footer}>
              <Text style={s.footerTitle}>DXA-QUALITY AI</Text>
              <Text style={s.footerText}>
                Basado en la memoria del Laboratorio de Innovación SER ·
                diciembre de 2026
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <DXAQualityApp />
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  flex: { flex: 1 },
  topBar: {
    minHeight: 78,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 19,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.white,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: {
    width: 39,
    height: 39,
    backgroundColor: colors.ink,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: -1,
  },
  brandTitle: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  brandCaption: {
    fontSize: 6.5,
    color: colors.muted,
    letterSpacing: 1.15,
    marginTop: 4,
  },
  badge: {
    borderWidth: 1,
    borderColor: "#B9DCDA",
    backgroundColor: colors.pale,
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  badgeText: {
    color: colors.teal,
    fontWeight: "700",
    fontSize: 8,
    letterSpacing: 1,
  },
  scroll: { flexGrow: 1, paddingHorizontal: 18 },
  content: {
    maxWidth: 880,
    width: "100%",
    alignSelf: "center",
    paddingTop: 22,
    paddingBottom: 26,
  },
  hero: { paddingTop: 23, paddingBottom: 32 },
  tag: {
    alignSelf: "flex-start",
    borderRadius: 6,
    backgroundColor: colors.pale,
    padding: 8,
    marginBottom: 25,
  },
  tagText: {
    fontSize: 8,
    letterSpacing: 1,
    fontWeight: "700",
    color: colors.teal,
  },
  heroTitle: {
    color: colors.ink,
    fontWeight: "700",
    fontSize: 37,
    lineHeight: 44,
    letterSpacing: -1.5,
    marginBottom: 21,
  },
  heroBody: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 25,
    maxWidth: 590,
  },
  heroChips: { flexDirection: "row", gap: 9, flexWrap: "wrap", marginTop: 25 },
  heroChip: {
    color: colors.teal,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#CCDDDF",
    borderRadius: 7,
  },
  homeRow: { flexDirection: "row", gap: 16, paddingTop: 4, paddingBottom: 24 },
  homeNumber: {
    color: colors.teal,
    fontSize: 13,
    fontWeight: "700",
    marginTop: 2,
    width: 24,
  },
  homeRowTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.ink,
    marginBottom: 5,
  },
  homeRowText: { fontSize: 12, lineHeight: 20, color: colors.muted },
  privacy: {
    textAlign: "center",
    paddingHorizontal: 12,
    color: colors.muted,
    fontSize: 10,
    lineHeight: 18,
    marginVertical: 9,
  },
  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  eyebrow: {
    fontSize: 8,
    fontWeight: "600",
    color: colors.muted,
    letterSpacing: 1,
  },
  steps: { flexDirection: "row", gap: 10, marginTop: 13, marginBottom: 26 },
  stepItem: { flex: 1 },
  stepBar: {
    height: 4,
    borderRadius: 4,
    backgroundColor: "#DDE6EB",
    marginBottom: 10,
  },
  stepText: { color: colors.muted, fontSize: 11 },
  pageEyebrow: {
    fontSize: 9,
    letterSpacing: 1.8,
    fontWeight: "700",
    color: colors.teal,
    marginBottom: 8,
  },
  pageTitle: {
    color: colors.ink,
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: -0.8,
    marginBottom: 24,
  },
  uploadPlaceholder: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#A8C4CC",
    borderRadius: 13,
    backgroundColor: "#F6FAFB",
    minHeight: 200,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 17,
    padding: 18,
  },
  uploadIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: colors.pale,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  uploadPlus: { fontSize: 30, color: colors.teal },
  uploadTitle: {
    fontSize: 15,
    color: colors.ink,
    fontWeight: "600",
    marginBottom: 9,
  },
  uploadHint: { fontSize: 11, color: colors.muted },
  helper: {
    fontSize: 11,
    color: colors.muted,
    lineHeight: 19,
    marginBottom: 12,
  },
  annotationRow: {
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 8,
  },
  annotationText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 18,
    color: colors.muted,
  },
  between: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 9,
  },
  panelTitle: { color: colors.ink, fontSize: 19, fontWeight: "700" },
  pill: {
    color: colors.teal,
    backgroundColor: colors.pale,
    padding: 8,
    borderRadius: 8,
    fontSize: 10,
    fontWeight: "600",
  },
  criterionNav: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    marginTop: 20,
    marginBottom: 26,
  },
  criterionNumber: {
    width: 40,
    height: 44,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  criterionSelected: { backgroundColor: colors.teal, borderColor: colors.teal },
  criterionNumberText: { fontSize: 12, color: colors.teal, fontWeight: "700" },
  domain: {
    color: colors.teal,
    fontSize: 9,
    letterSpacing: 1,
    fontWeight: "700",
    marginBottom: 10,
  },
  resultHero: {
    backgroundColor: colors.ink,
    borderRadius: 19,
    padding: 24,
    marginBottom: 17,
  },
  resultEyebrow: {
    fontSize: 9,
    color: "#A0D4CE",
    letterSpacing: 1.3,
    fontWeight: "600",
  },
  resultTitle: {
    color: colors.white,
    fontSize: 31,
    fontWeight: "700",
    marginVertical: 12,
  },
  resultText: { color: "#D6E4EC", fontSize: 13, marginBottom: 17 },
  resultState: { color: "#B9D2D7", fontSize: 11, lineHeight: 19 },
  body: { color: colors.ink, fontSize: 13, lineHeight: 22, marginTop: 9 },
  summaryRow: {
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    paddingVertical: 15,
    gap: 6,
  },
  summaryTitle: {
    color: colors.ink,
    fontWeight: "600",
    fontSize: 13,
    lineHeight: 20,
  },
  summaryLabel: { color: colors.teal, fontSize: 12, fontWeight: "600" },
  summarySeverity: { fontSize: 11, color: colors.muted },
  summaryComment: { fontSize: 12, color: colors.muted, lineHeight: 19 },
  exportButtons: { gap: 10 },
  navigation: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    paddingVertical: 16,
    flexWrap: "wrap",
  },
  footer: {
    marginTop: 24,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 23,
    gap: 6,
  },
  footerTitle: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.7,
  },
  footerText: { color: colors.muted, fontSize: 10, lineHeight: 17 },
});
