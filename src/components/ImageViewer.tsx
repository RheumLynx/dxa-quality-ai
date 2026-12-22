import { useMemo, useRef, useState } from "react";
import {
  Image,
  Modal,
  PanResponder,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { rectangleBetween } from "../domain/review";
import type { Box, LocalImage, Point } from "../domain/types";
import { Button, Link, colors } from "./ui";

type Props = {
  image: LocalImage;
  boxes: Box[];
  criterionId?: string;
  drawing?: boolean;
  onAddBox?: (box: Box) => void;
  onTouchActive?: (active: boolean) => void;
};
export function ImageViewer({
  image,
  boxes,
  criterionId = "",
  drawing = false,
  onAddBox,
  onTouchActive,
}: Props) {
  const [availableWidth, setAvailableWidth] = useState(300);
  const [draft, setDraft] = useState<ReturnType<typeof rectangleBetween>>(null);
  const [expanded, setExpanded] = useState(false);
  const [zoom, setZoom] = useState(1);
  const start = useRef<Point>({ x: 0, y: 0 });
  const dims = {
    width: Math.min(availableWidth, (480 * image.width) / image.height),
    height: 0,
  };
  dims.height = (dims.width * image.height) / image.width;
  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => drawing,
        onStartShouldSetPanResponderCapture: () => drawing,
        onPanResponderGrant: (event) => {
          start.current = {
            x: event.nativeEvent.locationX / dims.width,
            y: event.nativeEvent.locationY / dims.height,
          };
          setDraft(null);
          onTouchActive?.(true);
        },
        onPanResponderMove: (_event, gesture) =>
          setDraft(
            rectangleBetween(start.current, {
              x: start.current.x + gesture.dx / dims.width,
              y: start.current.y + gesture.dy / dims.height,
            }),
          ),
        onPanResponderRelease: (_event, gesture) => {
          const rect = rectangleBetween(start.current, {
            x: start.current.x + gesture.dx / dims.width,
            y: start.current.y + gesture.dy / dims.height,
          });
          if (rect && criterionId)
            onAddBox?.({
              id: `box-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              criterionId,
              ...rect,
            });
          setDraft(null);
          onTouchActive?.(false);
        },
        onPanResponderTerminate: () => {
          setDraft(null);
          onTouchActive?.(false);
        },
        onPanResponderTerminationRequest: () => false,
      }),
    [drawing, criterionId, dims.width, dims.height, onAddBox, onTouchActive],
  );

  function overlay(
    box: Pick<Box, "x" | "y" | "width" | "height">,
    index: number,
    draftBox = false,
  ) {
    return (
      <View
        pointerEvents="none"
        key={draftBox ? "draft" : index}
        style={[
          s.box,
          {
            left: `${box.x * 100}%`,
            top: `${box.y * 100}%`,
            width: `${box.width * 100}%`,
            height: `${box.height * 100}%`,
            borderStyle: draftBox ? "dashed" : "solid",
          },
        ]}
      >
        <Text style={s.boxLabel}>{draftBox ? "+" : index + 1}</Text>
      </View>
    );
  }
  return (
    <>
      <View
        onLayout={(event) =>
          setAvailableWidth(Math.max(1, event.nativeEvent.layout.width))
        }
        style={s.viewer}
      >
        <View
          testID="annotation-canvas"
          style={{
            width: dims.width,
            height: dims.height,
            position: "relative",
            alignSelf: "center",
          }}
          {...pan.panHandlers}
        >
          <Image
            pointerEvents="none"
            accessibilityLabel="Captura DXA seleccionada para revisión manual"
            source={{ uri: image.dataUrl }}
            style={{ width: "100%", height: "100%" }}
            resizeMode="contain"
          />
          {boxes.map((box, index) => overlay(box, index))}
          {draft ? overlay(draft, -1, true) : null}
        </View>
      </View>
      <View style={s.tools}>
        <Text style={s.resolution}>
          {image.width} × {image.height} px · {boxes.length} marcas manuales
        </Text>
        <Link
          label="Ampliar imagen"
          onPress={() => {
            setExpanded(true);
            setZoom(1);
          }}
        />
      </View>
      {drawing ? (
        <Text style={s.drawHint}>
          Arrastra sobre la imagen para marcar el criterio seleccionado. Las
          cajas las dibuja el evaluador.
        </Text>
      ) : null}
      <Modal
        visible={expanded}
        animationType="fade"
        onRequestClose={() => setExpanded(false)}
      >
        <View style={s.modal}>
          <View style={s.modalToolbar}>
            <Text style={s.modalTitle}>Vista ampliada · imagen original</Text>
            <View style={s.zoomButtons}>
              <Button secondary label="1×" onPress={() => setZoom(1)} />
              <Button secondary label="2×" onPress={() => setZoom(2)} />
              <Button secondary label="4×" onPress={() => setZoom(4)} />
              <Button label="Cerrar" onPress={() => setExpanded(false)} />
            </View>
          </View>
          <ScrollView>
            <ScrollView horizontal contentContainerStyle={{ padding: 20 }}>
              <View
                style={{ width: dims.width * zoom, height: dims.height * zoom }}
              >
                <Image
                  source={{ uri: image.dataUrl }}
                  style={{ width: "100%", height: "100%" }}
                  resizeMode="contain"
                />
                {boxes.map((box, index) => overlay(box, index))}
              </View>
            </ScrollView>
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}
const s = StyleSheet.create({
  viewer: {
    borderRadius: 12,
    backgroundColor: "#102335",
    overflow: "hidden",
    paddingVertical: 12,
  },
  box: {
    position: "absolute",
    borderWidth: 2,
    borderColor: "#F6B54D",
    backgroundColor: "#F6B54D15",
  },
  boxLabel: {
    alignSelf: "flex-start",
    fontSize: 10,
    color: "#102335",
    fontWeight: "700",
    backgroundColor: "#F6B54D",
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  tools: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 5,
  },
  resolution: { fontSize: 10, color: colors.muted },
  drawHint: {
    fontSize: 12,
    lineHeight: 19,
    color: colors.teal,
    marginBottom: 12,
  },
  modal: { flex: 1, backgroundColor: colors.paper, paddingTop: 50 },
  modalToolbar: { paddingHorizontal: 20, paddingBottom: 20, gap: 15 },
  modalTitle: { fontSize: 16, color: colors.ink, fontWeight: "700" },
  zoomButtons: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
});
