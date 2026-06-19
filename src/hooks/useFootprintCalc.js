import { useTripsStore } from '../store/tripsStore';
import { useActionsStore } from '../store/actionsStore';
import { useUserStore } from '../store/userStore';

export const useFootprintCalc = () => {
  const trips = useTripsStore((state) => state.trips);
  const actions = useActionsStore((state) => state.actions);
  const user = useUserStore((state) => state.user);

  // 1. Calculate travel emissions dynamically from trips
  const travelByMonth = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; // 12 months (Jan-Dec)
  
  // Sub-sources travel breakdown
  const travelBreakdown = {
    FLIGHT: 0,
    BUS: 0,
    AUTO_CNG: 0,
    MOTORBIKE: 0,
    CAR: 0,
    METRO: 0,
    TRAIN: 0,
    WALK_CYCLE: 0
  };

  trips.forEach((trip) => {
    const date = new Date(trip.date);
    const month = date.getMonth();
    const kg = trip.emissionsKg || 0;
    
    // Add to monthly travel total
    if (month >= 0 && month < 12) {
      travelByMonth[month] += kg;
    }
    
    // Add to sub-source
    if (trip.mode.includes('FLIGHT')) {
      travelBreakdown.FLIGHT += kg;
    } else if (trip.mode === 'BUS') {
      travelBreakdown.BUS += kg;
    } else if (trip.mode === 'AUTO_CNG') {
      travelBreakdown.AUTO_CNG += kg;
    } else if (trip.mode === 'MOTORBIKE') {
      travelBreakdown.MOTORBIKE += kg;
    } else if (trip.mode.includes('CAR')) {
      travelBreakdown.CAR += kg;
    } else if (trip.mode === 'METRO') {
      travelBreakdown.METRO += kg;
    } else if (trip.mode === 'TRAIN') {
      travelBreakdown.TRAIN += kg;
    } else {
      travelBreakdown.WALK_CYCLE += kg;
    }
  });

  // Calculate action savings to subtract
  // We divide annual action co2 savings by 12 to get monthly savings, 
  // and apply them to the months *after* they were completed (or to current metrics)
  const completedActions = actions.filter(a => a.completed);
  const totalAnnualSavingsKg = completedActions.reduce((sum, a) => sum + (a.co2Saving || 0), 0);
  const monthlySavingsKg = totalAnnualSavingsKg / 12;

  // 2. Base baseline for Home, Food, and Stuff (calibrated to hit [0.48, 0.71, 0.41, 0.68, 0.38, 0.31] tonnes)
  // We represent the 6 months: Jan, Feb, Mar, Apr, May, Jun (which is index 0 to 5)
  // Let's specify baseline values for Home, Food, Stuff per month (in kg CO2)
  const baselines = {
    // Jan: target 480kg, travel is ~225. Remaining = 255.
    0: { home: 130, food: 85, stuff: 40 },
    // Feb: target 710kg, travel is ~333. Remaining = 377.
    1: { home: 180, food: 120, stuff: 77 },
    // Mar: target 410kg, travel is ~192. Remaining = 218.
    2: { home: 110, food: 70, stuff: 38 },
    // Apr: target 680kg, travel is ~320. Remaining = 360.
    3: { home: 170, food: 110, stuff: 80 },
    // May: target 380kg, travel is ~178. Remaining = 202.
    4: { home: 120, food: 60, stuff: 22 },
    // Jun: target 310kg, travel is ~145. Remaining = 165.
    5: { home: 90, food: 50, stuff: 25 },
    // Rest of months (Jul-Dec) - simulate estimates based on May/Jun average
    6: { home: 110, food: 55, stuff: 25 },
    7: { home: 115, food: 60, stuff: 25 },
    8: { home: 100, food: 50, stuff: 25 },
    9: { home: 110, food: 55, stuff: 28 },
    10: { home: 115, food: 60, stuff: 30 },
    11: { home: 125, food: 65, stuff: 35 }
  };

  // Compile totals per category and month
  const monthlyTotals = []; // array of { monthIndex, monthName, Travel, Home, Food, Stuff, Total }
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  let totalTravelKg = 0;
  let totalHomeKg = 0;
  let totalFoodKg = 0;
  let totalStuffKg = 0;

  for (let m = 0; m < 12; m++) {
    const base = baselines[m] || { home: 110, food: 55, stuff: 25 };
    const travel = travelByMonth[m] || 0;
    
    // Apply completed action savings dynamically to active months (May, June, etc.)
    // If actions are completed, we deduct their proportional savings from those months
    let homeSaving = 0;
    let foodSaving = 0;
    let travelSaving = 0;
    let stuffSaving = 0;

    completedActions.forEach(action => {
      const completionMonth = new Date(action.completedDate).getMonth();
      if (m >= completionMonth) {
        // deduct 1/12 of annual savings per subsequent month
        const mSaving = action.co2Saving / 12;
        if (action.category === 'HOME') homeSaving += mSaving;
        if (action.category === 'FOOD') foodSaving += mSaving;
        if (action.category === 'TRANSPORT') travelSaving += mSaving;
        if (action.category === 'STUFF') stuffSaving += mSaving;
      }
    });

    const finalTravel = Math.max(0, travel - travelSaving);
    const finalHome = Math.max(0, base.home - homeSaving);
    const finalFood = Math.max(0, base.food - foodSaving);
    const finalStuff = Math.max(0, base.stuff - stuffSaving);
    const finalTotal = finalTravel + finalHome + finalFood + finalStuff;

    // Only add Jan-Jun (first 6 months) to the active calculations to reflect Naman's current year-to-date
    if (m < 6) {
      totalTravelKg += finalTravel;
      totalHomeKg += finalHome;
      totalFoodKg += finalFood;
      totalStuffKg += finalStuff;
    }

    monthlyTotals.push({
      monthIndex: m,
      monthName: monthNames[m],
      Travel: parseFloat((finalTravel / 1000).toFixed(3)), // in Tonnes
      Home: parseFloat((finalHome / 1000).toFixed(3)),
      Food: parseFloat((finalFood / 1000).toFixed(3)),
      Stuff: parseFloat((finalStuff / 1000).toFixed(3)),
      Total: parseFloat((finalTotal / 1000).toFixed(3)),
      TravelKg: Math.round(finalTravel),
      HomeKg: Math.round(finalHome),
      FoodKg: Math.round(finalFood),
      StuffKg: Math.round(finalStuff),
      TotalKg: Math.round(finalTotal)
    });
  }

  const grandTotalKg = totalTravelKg + totalHomeKg + totalFoodKg + totalStuffKg;
  const grandTotalTonnes = parseFloat((grandTotalKg / 1000).toFixed(2));

  // Category breakdown percentages
  const totalTravelTonnes = parseFloat((totalTravelKg / 1000).toFixed(2));
  const totalHomeTonnes = parseFloat((totalHomeKg / 1000).toFixed(2));
  const totalFoodTonnes = parseFloat((totalFoodKg / 1000).toFixed(2));
  const totalStuffTonnes = parseFloat((totalStuffKg / 1000).toFixed(2));

  const percentTravel = grandTotalKg > 0 ? Math.round((totalTravelKg / grandTotalKg) * 100) : 0;
  const percentHome = grandTotalKg > 0 ? Math.round((totalHomeKg / grandTotalKg) * 100) : 0;
  const percentFood = grandTotalKg > 0 ? Math.round((totalFoodKg / grandTotalKg) * 100) : 0;
  const percentStuff = grandTotalKg > 0 ? Math.round((totalStuffKg / grandTotalKg) * 100) : 0;

  // Identify top offender
  const categories = [
    { name: 'Travel', key: 'travel', value: totalTravelTonnes, pct: percentTravel, color: 'text-sky' },
    { name: 'Home', key: 'home', value: totalHomeTonnes, pct: percentHome, color: 'text-sage' },
    { name: 'Food', key: 'food', value: totalFoodTonnes, pct: percentFood, color: 'text-bark' },
    { name: 'Stuff', key: 'stuff', value: totalStuffTonnes, pct: percentStuff, color: 'text-sun' }
  ];
  categories.sort((a, b) => b.value - a.value);
  const topCategory = categories[0];

  // Specific Sub-Breakdown for Category Detail pages
  // Home sources: Electricity, Gas/LPG, Water, AC
  const homeBreakdown = {
    ELECTRICITY: totalHomeKg * 0.65,
    GAS_LPG: totalHomeKg * 0.20,
    AC: totalHomeKg * 0.10,
    WATER: totalHomeKg * 0.05
  };

  // Food sources: Meat, Dairy, Vegetables, Delivery
  const foodBreakdown = {
    VEGETABLES: totalFoodKg * 0.40,
    DAIRY: totalFoodKg * 0.35,
    MEAT: totalFoodKg * 0.15,
    DELIVERY: totalFoodKg * 0.10
  };

  // Stuff sources: Electronics, Clothes, Appliances, Packaging
  const stuffBreakdown = {
    ELECTRONICS: totalStuffKg * 0.45,
    CLOTHES: totalStuffKg * 0.30,
    APPLIANCES: totalStuffKg * 0.15,
    DELIVERY_PACK: totalStuffKg * 0.10
  };

  // Reductions vs last month
  // Comparing Month 5 (June) vs Month 4 (May)
  const juneTotal = monthlyTotals[5]?.TotalKg || 0;
  const mayTotal = monthlyTotals[4]?.TotalKg || 0;
  const pctReductionVsLastMonth = mayTotal > 0 ? Math.round(((mayTotal - juneTotal) / mayTotal) * 100) : 0;

  // Equivalencies
  const treesSavedEquivalent = Math.round(totalAnnualSavingsKg / 22);

  return {
    grandTotalTonnes,
    grandTotalKg,
    totalTravelTonnes,
    totalHomeTonnes,
    totalFoodTonnes,
    totalStuffTonnes,
    percentTravel,
    percentHome,
    percentFood,
    percentStuff,
    topCategory,
    categories,
    monthlyTotals: monthlyTotals.slice(0, 6), // Jan-Jun
    fullYearTotals: monthlyTotals,
    travelBreakdown,
    homeBreakdown,
    foodBreakdown,
    stuffBreakdown,
    pctReductionVsLastMonth,
    treesSavedEquivalent,
    totalAnnualSavingsKg
  };
};
