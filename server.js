require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Verifique se o arquivo existe
let EquipmentReport;
try {
  EquipmentReport = require('./models/EquipmentReport');
} catch (error) {
  console.error('Erro ao carregar modelo EquipmentReport:', error.message);
  // Se não existir, vamos definir um schema básico como fallback
  const equipmentReportSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    photo: { type: String, default: null },
    reportDateTime: { type: Date, required: true },
    laboratory: { type: String, required: true }
  }, { timestamps: true });
  
  EquipmentReport = mongoose.model('EquipmentReport', equipmentReportSchema);
}

const app = express();
const PORT = process.env.PORT || 3000;

// String de conexão do MongoDB Atlas - VEM DO .env
const MONGO_URI = 'mongodb+srv://JosueOliveira:PjCvrAVj4uYPW4Ba@cluster0.cbcmjlx.mongodb.net/equipment_reports?retryWrites=true&w=majority';
app.use(cors());

app.use(express.json({ limit: '10mb' }));

// Healthcheck
app.get('/', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Equipment Reports API',
    timestamp: new Date().toISOString()
  });
});

// List all equipment reports
app.get('/api/reports', async (req, res) => {
  try {
    const reports = await EquipmentReport.find().sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    console.error('Erro ao listar relatórios:', err);
    res.status(500).json({ error: 'Erro ao listar registros' });
  }
});

// Create new equipment report
app.post('/api/reports', async (req, res) => {
  try {
    const { 
      title, 
      description, 
      location, 
      photo, 
      reportDateTime, 
      laboratory 
    } = req.body;

    console.log('Dados recebidos:', { title, description, location, laboratory });

    if (!title || !description || !location || !reportDateTime || !laboratory) {
      return res.status(400).json({ 
        error: 'Campos obrigatórios: title, description, location, reportDateTime, laboratory' 
      });
    }

    const report = new EquipmentReport({
      title,
      description,
      location,
      photo: photo || null,
      reportDateTime: new Date(reportDateTime),
      laboratory,
    });

    await report.save();
    console.log('Relatório salvo com ID:', report._id);
    res.status(201).json(report);
  } catch (err) {
    console.error('Erro ao salvar relatório:', err);
    res.status(500).json({ error: 'Erro ao salvar registro' });
  }
});

// Get report by ID
app.get('/api/reports/:id', async (req, res) => {
  try {
    const report = await EquipmentReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ error: 'Registro não encontrado' });
    }
    res.json(report);
  } catch (err) {
    console.error('Erro ao buscar relatório:', err);
    res.status(500).json({ error: 'Erro ao buscar registro' });
  }
});

// Conexão com MongoDB
console.log('🔗 Conectando ao MongoDB Atlas...');

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB Atlas conectado com sucesso!');
    console.log('📊 Banco de dados: equipment_reports');
    
    app.listen(PORT, () => {
      console.log(`🚀 Servidor rodando na porta ${PORT}`);
      console.log(`📍 Healthcheck: http://localhost:${PORT}/`);
      console.log(`📝 API Reports: http://localhost:${PORT}/api/reports`);
    });
  })
  .catch((err) => {
    console.error('❌ Erro ao conectar no MongoDB Atlas:', err.message);
    console.log('💡 Verifique:');
    console.log('   1. Sua string de conexão do MongoDB Atlas');
    console.log('   2. Se o IP está liberado no Network Access');
    console.log('   3. Se o usuário e senha estão corretos');
    process.exit(1);
  });

// Tratamento graceful de shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Desconectando do MongoDB...');
  await mongoose.connection.close();
  process.exit(0);
});