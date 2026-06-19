// Emission factors (kg CO2 per unit) for the Indian context

export const TRANSPORT_FACTORS = {
  WALKING: 0,
  CYCLING: 0,
  METRO: 0.031,      // kg CO2 per km (electric metro rail)
  BUS: 0.054,        // kg CO2 per km (typical Indian city bus passenger average)
  AUTO_CNG: 0.082,   // kg CO2 per km (compressed natural gas auto-rickshaw)
  MOTORBIKE: 0.113,  // kg CO2 per km (two-wheeler petrol)
  CAR_PETROL: 0.210, // kg CO2 per km (mid-sized petrol car)
  CAR_DIESEL: 0.171, // kg CO2 per km (mid-sized diesel car)
  TRAIN: 0.014,      // kg CO2 per km (Indian Railways passenger average)
  FLIGHT_SHORT: 0.255, // kg CO2 per km (domestic flights < 1000 km)
  FLIGHT_LONG: 0.195   // kg CO2 per km (international flights >= 1000 km)
};

export const HOME_FACTORS = {
  ELECTRICITY: 0.82,  // kg CO2 per kWh (India's average grid emission factor)
  LPG: 2.98,          // kg CO2 per kg of LPG (cylinder uses ~14.2 kg LPG)
  WATER: 0.0003,      // kg CO2 per liter (pumping + municipal treatment)
  AC_EXTRA: 0.15      // Additional kg CO2 per hour of AC use
};

export const FOOD_FACTORS = {
  MEAT: 4.8,         // kg CO2 per portion (mutton/chicken/fish)
  DAIRY: 1.8,        // kg CO2 per portion (paneer/milk/butter)
  VEGETABLE: 0.4,    // kg CO2 per portion (dal, rice, vegetables)
  DELIVERY_PACKAGING: 0.35 // Extra kg CO2 per home delivery (Zomato/Swiggy packaging + ride)
};

export const STUFF_FACTORS = {
  ELECTRONICS: 0.25, // kg CO2 per ₹100 spent (production + logistics)
  CLOTHES: 0.18,     // kg CO2 per ₹100 spent (fast fashion average)
  APPLIANCES: 0.32,  // kg CO2 per ₹100 spent
  E_COMMERCE: 0.12   // kg CO2 per ₹100 spent (logistics + packaging)
};

// Help descriptions and relatable comparisons for India
export const COMPARISONS = {
  CO2_TO_TREES: 22, // 1 mature tree absorbs ~22 kg CO2 per year
  CO2_TO_CAR_KM: 0.21, // 1 km in petrol car is 0.21 kg CO2
  getRelatableString: (co2Kg) => {
    if (co2Kg < 1) return `${(co2Kg * 1000).toFixed(0)} grams of CO₂`;
    const trees = (co2Kg / COMPARISONS.CO2_TO_TREES).toFixed(1);
    const carKm = (co2Kg / COMPARISONS.CO2_TO_CAR_KM).toFixed(0);
    
    if (co2Kg > 100) {
      return `Equivalent to the yearly CO₂ absorbed by ${trees} trees, or driving a petrol car for ${carKm} km.`;
    }
    return `Equivalent to driving a petrol car for ${carKm} km.`;
  }
};
