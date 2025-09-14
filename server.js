import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares
app.use(express.json());
app.use(cors());
app.use(morgan("dev"));

// Conexión a MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ Conectado a MongoDB Atlas"))
  .catch((error) => console.error("❌ Error al conectar a MongoDB:", error));

// Modelo de Póliza
const polizaSchema = new mongoose.Schema({
  numeroPoliza: { type: String, required: true, unique: true },
  tipoSeguro: { type: String, required: true },
  titular: { type: String, required: true },
  monto: { type: Number, required: true },
});

const Poliza = mongoose.model("Poliza", polizaSchema);

// Rutas

// ➕ Crear póliza
app.post("/polizas", async (req, res) => {
  try {
    const nuevaPoliza = new Poliza(req.body);
    const guardada = await nuevaPoliza.save();
    res.status(201).json(guardada);
  } catch (error) {
    res.status(400).json({ message: "Error al crear póliza", error });
  }
});

// 📋 Obtener todas las pólizas
app.get("/polizas", async (req, res) => {
  try {
    const polizas = await Poliza.find();
    res.json(polizas);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener pólizas", error });
  }
});

// 🔎 Obtener póliza por número
app.get("/polizas/:numeroPoliza", async (req, res) => {
  try {
    const poliza = await Poliza.findOne({ numeroPoliza: req.params.numeroPoliza });
    if (!poliza) {
      return res.status(404).json({ message: "Póliza no encontrada" });
    }
    res.json(poliza);
  } catch (error) {
    res.status(500).json({ message: "Error al buscar póliza", error });
  }
});

// ✏ Editar póliza por número
app.put("/polizas/:numeroPoliza", async (req, res) => {
  try {
    const actualizada = await Poliza.findOneAndUpdate(
      { numeroPoliza: req.params.numeroPoliza },
      req.body,
      { new: true } // Devuelve el documento actualizado
    );
    if (!actualizada) {
      return res.status(404).json({ message: "Póliza no encontrada para actualizar" });
    }
    res.json(actualizada);
  } catch (error) {
    res.status(400).json({ message: "Error al actualizar póliza", error });
  }
});

// 🗑 Eliminar póliza por número
app.delete("/polizas/:numeroPoliza", async (req, res) => {
  try {
    const eliminada = await Poliza.findOneAndDelete({ numeroPoliza: req.params.numeroPoliza });
    if (!eliminada) {
      return res.status(404).json({ message: "Póliza no encontrada para eliminar" });
    }
    res.json({ message: "Póliza eliminada correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar póliza", error });
  }
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log('🚀 Servidor corriendo en http://localhost:${PORT}');
});