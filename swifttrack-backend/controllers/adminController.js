const LogisticCenter = require('../models/LogisticCenter');
const Shipment = require('../models/Shipment');
const User = require('../models/User');

exports.createHub = async (req, res) => {
  try {
    const { hub_code, name, city, address, capacity, contactPhone } = req.body;

    const existingHub = await LogisticCenter.findOne({ hub_code });
    if (existingHub) {
      return res.status(400).json({ message: 'A hub with this code already exists.' });
    }

    const hub = await LogisticCenter.create({
      hub_code,
      name,
      city,
      address,
      capacity,
      contactPhone
    });

    res.status(201).json({
      message: 'Hub created successfully',
      hub
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.assignAgent = async (req, res) => {
  try {
    const { id } = req.params;
    const { agentId, hubId } = req.body;

    const shipment = await Shipment.findById(id);
    if (!shipment) {
      return res.status(404).json({ message: 'Shipment not found.' });
    }

    const agent = await User.findById(agentId);
    if (!agent || agent.role !== 'agent') {
      return res.status(404).json({ message: 'Agent not found.' });
    }

    shipment.assignedAgent = agentId;
    if (hubId) shipment.currentHub = hubId;
    await shipment.save();

    agent.agentDetails.currentDelivery = shipment._id;
    await agent.save();

    res.status(200).json({
      message: 'Agent assigned successfully',
      tracking_id: shipment.tracking_id,
      assignedAgent: agent.name
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};