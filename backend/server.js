require('dotenv').config(); // Carga las variables del archivo .env
const app = require('./src/app');

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor DISSARM corriendo en http://localhost:${PORT}`);
});