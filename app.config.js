// GitHub Pages sirve la web en /<repositorio>/. El flujo de publicación define
// EXPO_BASE_URL; en desarrollo y en móvil queda vacío y no tiene efecto.
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    baseUrl: process.env.EXPO_BASE_URL || "",
  },
});
