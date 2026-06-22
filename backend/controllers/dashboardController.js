import { dbManager } from '../utils/dbManager.js';

/**
 * @desc    Get dashboard summary statistics and analytics
 * @route   GET /api/dashboard
 * @access  Private (Auth required)
 */
export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;

    // 1. Fetch all documents for this user
    const documents = await dbManager.findDocumentsByUser(userId);

    // 2. Count total documents
    const totalDocuments = documents.length;

    // 3. Compute category distribution
    const categories = ['Safety', 'Maintenance', 'Operations', 'Technical', 'General'];
    const categoryCounts = {};
    categories.forEach(cat => { categoryCounts[cat] = 0; });

    documents.forEach(doc => {
      const cat = doc.category || 'General';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    const categoryDistribution = Object.keys(categoryCounts).map(name => ({
      name,
      value: categoryCounts[name]
    })).filter(item => item.value > 0); // Only return categories with documents

    // If empty, supply a default set
    if (categoryDistribution.length === 0) {
      categories.forEach(name => {
        categoryDistribution.push({ name, value: 0 });
      });
    }

    // 4. Extract flat unique lists of Equipment, Maintenance, and Safety tags
    const equipmentSet = new Set();
    const maintenanceSet = new Set();
    const safetySet = new Set();

    documents.forEach(doc => {
      if (doc.extractedEquipment) {
        doc.extractedEquipment.forEach(item => {
          if (item && item.trim() !== '') equipmentSet.add(item.trim());
        });
      }
      if (doc.extractedMaintenance) {
        doc.extractedMaintenance.forEach(item => {
          if (item && item.trim() !== '') maintenanceSet.add(item.trim());
        });
      }
      if (doc.extractedSafety) {
        doc.extractedSafety.forEach(item => {
          if (item && item.trim() !== '') safetySet.add(item.trim());
        });
      }
    });

    const equipmentMentions = Array.from(equipmentSet);
    const maintenanceRecords = Array.from(maintenanceSet);
    const safetyProcedures = Array.from(safetySet);

    // 5. Slice 5 most recent documents from user documents list
    const recentActivity = documents.slice(0, 5).map(doc => ({
      _id: doc._id,
      title: doc.title,
      fileType: doc.fileType,
      fileSize: doc.fileSize,
      createdAt: doc.createdAt,
      category: doc.category
    }));

    return res.json({
      totalDocuments,
      categoryDistribution,
      equipmentMentions,
      maintenanceRecords,
      safetyProcedures,
      recentActivity
    });
  } catch (error) {
    console.error('Failed to get dashboard statistics:', error);
    return res.status(500).json({ message: `Server error: ${error.message}` });
  }
};
