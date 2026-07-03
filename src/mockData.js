export const initialAlarms = [
  {
    id: 1,
    timestamp: "14:21:02.215",
    assetId: "RAM-765-L1",
    description: "Breaker TRIPPED - Rampur 765 kV Line 1",
    severity: "critical",
    status: "unack",
    operator: "SYSTEM",
    isHistorical: false
  },
  {
    id: 2,
    timestamp: "14:20:58.112",
    assetId: "UNN-765-L2",
    description: "Thermal limit exceeded",
    severity: "major",
    status: "active",
    operator: "J. Miller",
    isHistorical: false
  },
  {
    id: 3,
    timestamp: "14:20:41.331",
    assetId: "RAJ-765-L3",
    description: "Reactive power imbalance",
    severity: "minor",
    status: "ack",
    operator: "S. Chen",
    isHistorical: false
  },
  {
    id: 4,
    timestamp: "14:20:12.201",
    assetId: "PUN-765-BUS",
    description: "Load increase detected +8%",
    severity: "info",
    status: "logged",
    operator: "SYSTEM",
    isHistorical: false
  },
  {
    id: 5,
    timestamp: "14:19:58.782",
    assetId: "VIND-GEN-03",
    description: "Generation ramp command received",
    severity: "info",
    status: "active",
    operator: "SYSTEM",
    isHistorical: false
  },
  {
    id: 6,
    timestamp: "14:19:31.502",
    assetId: "UNN-765-TR1",
    description: "Transformer temperature rising",
    severity: "minor",
    status: "ack",
    operator: "S. Chen",
    isHistorical: false
  },
  {
    id: 7,
    timestamp: "14:18:55.102",
    assetId: "RAJ-765-L2",
    description: "Line loading 84%",
    severity: "major",
    status: "active",
    operator: "J. Miller",
    isHistorical: false
  },
  {
    id: 8,
    timestamp: "14:18:22.442",
    assetId: "PUN-765-BUS",
    description: "Demand spike forecast triggered",
    severity: "info",
    status: "ai event",
    operator: "AI",
    isHistorical: false
  },
  // Historical Alarms (below the buffer line)
  {
    id: 9,
    timestamp: "14:19:20.110",
    assetId: "VIND-GEN-01",
    description: "Generation ramp initiated - Vindhyachal Plant",
    severity: "info",
    status: "logged",
    operator: "SYSTEM",
    isHistorical: true
  },
  {
    id: 10,
    timestamp: "14:18:55.102",
    assetId: "RAJ-765-L2",
    description: "Central corridor loading 84%",
    severity: "major",
    status: "active",
    operator: "J. Miller",
    isHistorical: true
  },
  {
    id: 11,
    timestamp: "14:18:22.442",
    assetId: "PUN-765-BUS",
    description: "Load spike forecast detected",
    severity: "info",
    status: "logged",
    operator: "SYSTEM",
    isHistorical: true
  }
];

export const initialTimelineEvents = [
  {
    id: 101,
    timestamp: "14:21:02.215",
    description: "Breaker TRIPPED - Rampur 765 kV Line",
    severity: "critical",
    isHistorical: false
  },
  {
    id: 102,
    timestamp: "14:21:01.302",
    description: "Overcurrent detected - Rampur protection relay",
    severity: "critical",
    isHistorical: false
  },
  {
    id: 103,
    timestamp: "14:20:58.112",
    description: "Thermal limit exceeded - Unnao-Rampur Circuit",
    severity: "major",
    isHistorical: false
  },
  {
    id: 104,
    timestamp: "14:20:41.331",
    description: "Reactive imbalance detected - Rajasthan 765 Bus",
    severity: "minor", // Major orange in text? Let's check image. Oh, it has orange dot, wait, dot color is yellow/gold or orange? Let's make it minor/major.
    isHistorical: false
  },
  {
    id: 105,
    timestamp: "14:20:12.201",
    description: "Demand ramp detected - Pune Load Centre",
    severity: "info",
    isHistorical: false
  },
  {
    id: 106,
    timestamp: "14:19:58.782",
    description: "AI advisory issued - Predictive congestion",
    severity: "info",
    isHistorical: false
  },
  {
    id: 107,
    timestamp: "14:19:20.110",
    description: "Generation ramp initiated - Vindhyachal Plant",
    severity: "historical",
    isHistorical: true
  },
  {
    id: 108,
    timestamp: "14:18:55.102",
    description: "Central corridor loading 84%",
    severity: "historical",
    isHistorical: true
  },
  {
    id: 109,
    timestamp: "14:18:22.442",
    description: "Load spike forecast detected",
    severity: "historical",
    isHistorical: true
  }
];
