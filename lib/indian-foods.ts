export type IndianFoodItem = {
  id: string;
  name: string;
  serving: string;
  category: 'grain' | 'protein' | 'meal' | 'snack' | 'dairy' | 'fruit' | 'vegetable';
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};

export const INDIAN_FOODS: IndianFoodItem[] = [
  { id: 'roti', name: 'Whole-wheat roti', serving: '1 medium roti (~35 g)', category: 'grain', calories: 110, protein_g: 3.2, carbs_g: 22, fat_g: 1.5 },
  { id: 'rice', name: 'Cooked rice', serving: '1 katori (~150 g)', category: 'grain', calories: 195, protein_g: 4, carbs_g: 43, fat_g: 0.4 },
  { id: 'brown-rice', name: 'Cooked brown rice', serving: '1 katori (~150 g)', category: 'grain', calories: 165, protein_g: 3.5, carbs_g: 34, fat_g: 1.3 },
  { id: 'dal', name: 'Dal tadka', serving: '1 katori (~150 g)', category: 'protein', calories: 170, protein_g: 9, carbs_g: 24, fat_g: 5 },
  { id: 'moong-dal', name: 'Moong dal', serving: '1 katori (~150 g)', category: 'protein', calories: 145, protein_g: 10, carbs_g: 23, fat_g: 1.5 },
  { id: 'rajma', name: 'Rajma curry', serving: '1 katori (~150 g)', category: 'protein', calories: 185, protein_g: 11, carbs_g: 29, fat_g: 3 },
  { id: 'chana', name: 'Chana masala', serving: '1 katori (~150 g)', category: 'protein', calories: 205, protein_g: 10, carbs_g: 31, fat_g: 5 },
  { id: 'paneer', name: 'Paneer bhurji', serving: '1 serving (~150 g)', category: 'protein', calories: 285, protein_g: 20, carbs_g: 9, fat_g: 19 },
  { id: 'tofu', name: 'Tofu bhurji', serving: '1 serving (~150 g)', category: 'protein', calories: 180, protein_g: 18, carbs_g: 8, fat_g: 9 },
  { id: 'curd', name: 'Plain curd', serving: '1 bowl (~150 g)', category: 'dairy', calories: 95, protein_g: 5, carbs_g: 7, fat_g: 5 },
  { id: 'milk', name: 'Milk (toned)', serving: '1 glass (200 ml)', category: 'dairy', calories: 120, protein_g: 6.5, carbs_g: 9.5, fat_g: 6 },
  { id: 'egg', name: 'Boiled egg', serving: '1 large egg', category: 'protein', calories: 78, protein_g: 6.3, carbs_g: 0.6, fat_g: 5.3 },
  { id: 'egg-bhurji', name: 'Egg bhurji', serving: '2 eggs, cooked with onion/tomato', category: 'protein', calories: 205, protein_g: 14, carbs_g: 5, fat_g: 14 },
  { id: 'chicken', name: 'Chicken curry', serving: '1 serving (~150 g, edible portion)', category: 'protein', calories: 250, protein_g: 27, carbs_g: 7, fat_g: 12 },
  { id: 'grilled-chicken', name: 'Grilled chicken', serving: '100 g cooked', category: 'protein', calories: 165, protein_g: 31, carbs_g: 0, fat_g: 3.6 },
  { id: 'idli', name: 'Idli', serving: '2 medium idlis', category: 'grain', calories: 140, protein_g: 4, carbs_g: 29, fat_g: 1 },
  { id: 'sambar', name: 'Sambar', serving: '1 katori (~150 ml)', category: 'meal', calories: 95, protein_g: 5, carbs_g: 15, fat_g: 2 },
  { id: 'poha', name: 'Vegetable poha', serving: '1 medium plate (~200 g)', category: 'meal', calories: 230, protein_g: 5, carbs_g: 42, fat_g: 6 },
  { id: 'upma', name: 'Vegetable upma', serving: '1 medium bowl (~200 g)', category: 'meal', calories: 245, protein_g: 7, carbs_g: 42, fat_g: 6 },
  { id: 'besan-chilla', name: 'Besan chilla', serving: '2 medium chillas', category: 'meal', calories: 240, protein_g: 12, carbs_g: 30, fat_g: 8 },
  { id: 'sprouts', name: 'Moong sprouts chaat', serving: '1 bowl (~150 g)', category: 'snack', calories: 150, protein_g: 10, carbs_g: 24, fat_g: 2 },
  { id: 'roasted-chana', name: 'Roasted chana', serving: '1 handful (~30 g)', category: 'snack', calories: 115, protein_g: 6, carbs_g: 19, fat_g: 2 },
  { id: 'banana', name: 'Banana', serving: '1 medium banana', category: 'fruit', calories: 105, protein_g: 1.3, carbs_g: 27, fat_g: 0.4 },
  { id: 'apple', name: 'Apple', serving: '1 medium apple', category: 'fruit', calories: 95, protein_g: 0.5, carbs_g: 25, fat_g: 0.3 },
  { id: 'salad', name: 'Kachumber salad', serving: '1 bowl (~150 g)', category: 'vegetable', calories: 45, protein_g: 2, carbs_g: 9, fat_g: 0.5 },
  { id: 'khichdi', name: 'Moong dal khichdi', serving: '1 medium bowl (~250 g)', category: 'meal', calories: 260, protein_g: 11, carbs_g: 43, fat_g: 5 },
  { id: 'plain-dosa', name: 'Plain dosa', serving: '1 medium dosa', category: 'meal', calories: 190, protein_g: 4, carbs_g: 32, fat_g: 5 },
  { id: 'masala-dosa', name: 'Masala dosa', serving: '1 medium dosa with potato filling', category: 'meal', calories: 350, protein_g: 8, carbs_g: 55, fat_g: 11 },
  { id: 'plain-paratha', name: 'Plain paratha', serving: '1 medium paratha', category: 'grain', calories: 180, protein_g: 4, carbs_g: 28, fat_g: 6 },
  { id: 'aloo-paratha', name: 'Aloo paratha', serving: '1 medium paratha', category: 'meal', calories: 250, protein_g: 6, carbs_g: 38, fat_g: 8 },
  { id: 'chai', name: 'Milk tea with sugar', serving: '1 cup (~150 ml, 1 tsp sugar)', category: 'dairy', calories: 75, protein_g: 2, carbs_g: 11, fat_g: 2.5 },
  { id: 'veg-pulao', name: 'Vegetable pulao', serving: '1 katori (~180 g)', category: 'meal', calories: 230, protein_g: 5, carbs_g: 40, fat_g: 5 },
  { id: 'pav-bhaji', name: 'Pav bhaji', serving: '1 plate (2 pav + bhaji)', category: 'meal', calories: 450, protein_g: 10, carbs_g: 65, fat_g: 15 },
  { id: 'chicken-biryani', name: 'Chicken biryani', serving: '1 medium plate (~300 g)', category: 'meal', calories: 500, protein_g: 28, carbs_g: 62, fat_g: 16 },
  { id: 'veg-sabzi', name: 'Mixed vegetable sabzi', serving: '1 katori (~150 g)', category: 'vegetable', calories: 115, protein_g: 3, carbs_g: 13, fat_g: 6 },
];

export type IndianRecipe = {
  id: string;
  meal: 'breakfast' | 'lunch' | 'snack' | 'dinner';
  name: string;
  description: string;
  preference: Array<'vegetarian' | 'eggetarian' | 'non_vegetarian' | 'vegan' | 'no_preference'>;
  serving: string;
  prep_minutes: number;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  ingredients: string[];
  steps: string[];
};

const VEGETARIAN = ['vegetarian', 'eggetarian', 'non_vegetarian', 'no_preference'] as const;
const VEGAN = ['vegan', 'vegetarian', 'eggetarian', 'non_vegetarian', 'no_preference'] as const;
const EGG = ['eggetarian', 'non_vegetarian', 'no_preference'] as const;
const NON_VEG = ['non_vegetarian', 'no_preference'] as const;

export const INDIAN_RECIPES: IndianRecipe[] = [
  { id: 'besan-chilla-curd', meal: 'breakfast', name: 'Besan chilla + curd', description: 'Protein-forward savoury breakfast with a cooling curd side.', preference: [...VEGETARIAN], serving: '2 medium chillas + 100 g plain curd', prep_minutes: 20, calories: 310, protein_g: 17, carbs_g: 36, fat_g: 11, ingredients: ['Besan 60 g', 'Curd 100 g', 'Onion, tomato, coriander', 'Ajwain, turmeric, salt', '1 tsp oil'], steps: ['Whisk besan with water and spices into a pourable batter.', 'Fold in chopped vegetables and coriander.', 'Cook two chillas on a lightly oiled tawa until both sides are cooked.', 'Serve with plain curd.'] },
  { id: 'veg-poha', meal: 'breakfast', name: 'Vegetable poha', description: 'A familiar breakfast with peas, peanuts and vegetables.', preference: [...VEGAN], serving: '1 medium plate (~220 g)', prep_minutes: 15, calories: 285, protein_g: 7, carbs_g: 48, fat_g: 8, ingredients: ['Poha 60 g dry', 'Peas and onion', 'Carrot, curry leaves, mustard seeds', '1 tsp oil', 'Lemon and coriander'], steps: ['Rinse poha briefly and let it soften.', 'Temper mustard seeds and curry leaves in oil.', 'Cook onion, carrot and peas until tender.', 'Fold in poha, turmeric and salt; steam for 2–3 minutes.', 'Finish with lemon and coriander.'] },
  { id: 'idli-sambar', meal: 'breakfast', name: 'Idli + sambar', description: 'Steamed breakfast with lentil and vegetable sambar.', preference: [...VEGAN], serving: '2 medium idlis + 1 bowl sambar', prep_minutes: 10, calories: 300, protein_g: 11, carbs_g: 55, fat_g: 4, ingredients: ['2 medium idlis', 'Sambar 200 ml', 'Coriander and lemon'], steps: ['Steam or warm the idlis.', 'Heat sambar until piping hot.', 'Serve together with coriander and lemon.'] },
  { id: 'tofu-bhurji-toast', meal: 'breakfast', name: 'Tofu bhurji toast', description: 'Dairy-free protein option with whole-wheat toast.', preference: ['vegan', 'vegetarian', 'eggetarian', 'non_vegetarian', 'no_preference'], serving: '120 g tofu + 2 small toast slices', prep_minutes: 15, calories: 295, protein_g: 20, carbs_g: 34, fat_g: 9, ingredients: ['Firm tofu 120 g', '2 small whole-wheat bread slices', 'Onion, tomato, capsicum', '1 tsp oil', 'Turmeric, cumin and pepper'], steps: ['Crumble tofu and chop vegetables.', 'Cook vegetables with spices in a little oil.', 'Add tofu and cook for 4–5 minutes.', 'Serve with toasted bread.'] },
  { id: 'egg-bhurji-roti', meal: 'breakfast', name: 'Egg bhurji + roti', description: 'A filling egg-based breakfast.', preference: [...EGG], serving: '2 eggs + 1 medium roti', prep_minutes: 15, calories: 330, protein_g: 19, carbs_g: 30, fat_g: 14, ingredients: ['2 eggs', '1 medium whole-wheat roti', 'Onion, tomato, coriander', '1 tsp oil', 'Turmeric and pepper'], steps: ['Cook onion and tomato with spices in a little oil.', 'Add beaten eggs and stir until just set.', 'Serve with one medium roti.'] },
  { id: 'dal-roti-sabzi', meal: 'lunch', name: 'Dal + roti + seasonal sabzi', description: 'Balanced home-style lunch with lentils, whole grains and vegetables.', preference: [...VEGAN], serving: '1 katori dal + 2 rotis + 1 katori sabzi', prep_minutes: 25, calories: 465, protein_g: 17, carbs_g: 72, fat_g: 12, ingredients: ['Cooked dal 150 g', '2 medium rotis', 'Seasonal mixed sabzi 150 g', 'Salad and lemon', 'Up to 1 tsp oil for the sabzi'], steps: ['Prepare dal with cumin, garlic and turmeric.', 'Cook seasonal vegetables with spices and a measured amount of oil.', 'Serve dal and sabzi with two medium rotis and salad.'] },
  { id: 'rajma-rice-salad', meal: 'lunch', name: 'Rajma chawal + salad', description: 'A fibre-rich classic with a measured rice portion.', preference: [...VEGAN], serving: '1 katori rajma + 1 katori cooked rice + salad', prep_minutes: 30, calories: 455, protein_g: 17, carbs_g: 78, fat_g: 7, ingredients: ['Cooked rajma 150 g', 'Cooked rice 130 g', 'Tomato, onion and ginger', 'Cumin, coriander and garam masala', 'Kachumber salad'], steps: ['Cook soaked rajma until soft.', 'Prepare a tomato-onion masala with a measured amount of oil.', 'Simmer rajma in the masala until thick.', 'Serve with a measured bowl of rice and salad.'] },
  { id: 'paneer-roti', meal: 'lunch', name: 'Paneer bhurji + roti', description: 'A higher-protein vegetarian lunch; choose lower-fat paneer if preferred.', preference: [...VEGETARIAN], serving: '120 g paneer bhurji + 2 rotis + salad', prep_minutes: 20, calories: 510, protein_g: 27, carbs_g: 55, fat_g: 19, ingredients: ['Paneer 120 g', '2 medium rotis', 'Onion, tomato and capsicum', 'Spices and 1 tsp oil', 'Salad'], steps: ['Crumble paneer and chop vegetables.', 'Cook vegetables with spices in a small amount of oil.', 'Add paneer and warm through.', 'Serve with rotis and salad.'] },
  { id: 'egg-curry-rice', meal: 'lunch', name: 'Egg curry + rice', description: 'Egg curry served with a measured rice portion.', preference: [...EGG], serving: '2 eggs + 1 katori curry + 1 katori rice', prep_minutes: 25, calories: 495, protein_g: 23, carbs_g: 62, fat_g: 16, ingredients: ['2 boiled eggs', 'Cooked rice 130 g', 'Tomato, onion and ginger-garlic', 'Spices and 1 tsp oil'], steps: ['Prepare onion-tomato masala with measured oil.', 'Add water and simmer to make a light gravy.', 'Add boiled eggs and simmer for 5 minutes.', 'Serve with measured cooked rice.'] },
  { id: 'chicken-roti', meal: 'lunch', name: 'Chicken curry + roti', description: 'A home-style lean-protein lunch.', preference: [...NON_VEG], serving: '120 g cooked chicken + 2 rotis + salad', prep_minutes: 30, calories: 490, protein_g: 37, carbs_g: 48, fat_g: 14, ingredients: ['Chicken 120 g', '2 medium rotis', 'Tomato, onion, ginger-garlic', 'Spices and 1 tsp oil', 'Salad'], steps: ['Cook chicken thoroughly with ginger-garlic and spices.', 'Prepare a light onion-tomato gravy with measured oil.', 'Simmer chicken until fully cooked and tender.', 'Serve with rotis and salad.'] },
  { id: 'roasted-chana-fruit', meal: 'snack', name: 'Roasted chana + fruit', description: 'A portable snack with fibre and a little plant protein.', preference: [...VEGAN], serving: '30 g roasted chana + 1 small fruit', prep_minutes: 2, calories: 190, protein_g: 7, carbs_g: 36, fat_g: 2, ingredients: ['Roasted chana 30 g', '1 small seasonal fruit'], steps: ['Measure one small handful of roasted chana.', 'Wash and serve with one seasonal fruit.'] },
  { id: 'sprouts-chaat', meal: 'snack', name: 'Moong sprouts chaat', description: 'Fresh chaat with lemon and vegetables.', preference: [...VEGAN], serving: '1 medium bowl (~180 g)', prep_minutes: 10, calories: 165, protein_g: 10, carbs_g: 26, fat_g: 3, ingredients: ['Moong sprouts 120 g', 'Tomato, onion and cucumber', 'Lemon, coriander and roasted cumin', 'Optional chilli'], steps: ['Steam sprouts until tender if raw sprouts do not suit you.', 'Mix with chopped vegetables.', 'Season with lemon, coriander and cumin.'] },
  { id: 'curd-fruit', meal: 'snack', name: 'Curd + seasonal fruit', description: 'Simple snack with protein from curd.', preference: [...VEGETARIAN], serving: '150 g plain curd + 1 small fruit', prep_minutes: 3, calories: 175, protein_g: 8, carbs_g: 28, fat_g: 4, ingredients: ['Plain curd 150 g', '1 small seasonal fruit', 'Cinnamon (optional)'], steps: ['Add chopped fruit to plain curd.', 'Finish with a pinch of cinnamon if desired.'] },
  { id: 'boiled-eggs', meal: 'snack', name: 'Boiled eggs', description: 'A simple protein-rich snack.', preference: [...EGG], serving: '2 large boiled eggs', prep_minutes: 12, calories: 156, protein_g: 13, carbs_g: 1, fat_g: 11, ingredients: ['2 eggs', 'Water'], steps: ['Boil eggs until the yolks are fully set.', 'Cool, peel and serve.'] },
  { id: 'khichdi-curd', meal: 'dinner', name: 'Moong dal khichdi + curd', description: 'A gentle one-pot dinner with rice, lentils and vegetables.', preference: [...VEGETARIAN], serving: '1.5 bowls khichdi + 100 g curd', prep_minutes: 25, calories: 420, protein_g: 18, carbs_g: 66, fat_g: 9, ingredients: ['Rice 40 g dry', 'Moong dal 35 g dry', 'Mixed vegetables', '1 tsp ghee or oil', 'Curd 100 g'], steps: ['Rinse rice and moong dal.', 'Pressure cook with vegetables, turmeric and water until soft.', 'Add a measured teaspoon of ghee or oil.', 'Serve with plain curd.'] },
  { id: 'tofu-rice', meal: 'dinner', name: 'Tofu vegetable rice bowl', description: 'Dairy-free dinner with tofu and vegetables.', preference: [...VEGAN], serving: '120 g tofu + 1 small bowl cooked rice + vegetables', prep_minutes: 20, calories: 425, protein_g: 21, carbs_g: 58, fat_g: 11, ingredients: ['Tofu 120 g', 'Cooked rice 120 g', 'Mixed vegetables', '1 tsp oil', 'Soy sauce or Indian spices (optional)'], steps: ['Pan-sear tofu with a little oil.', 'Add vegetables and cook until tender.', 'Season lightly and serve with a small bowl of rice.'] },
  { id: 'paneer-sabzi-roti', meal: 'dinner', name: 'Paneer and vegetable sabzi + roti', description: 'Vegetarian dinner with measured grain and paneer portions.', preference: [...VEGETARIAN], serving: '100 g paneer sabzi + 1 roti + salad', prep_minutes: 20, calories: 410, protein_g: 23, carbs_g: 39, fat_g: 17, ingredients: ['Paneer 100 g', '1 medium roti', 'Capsicum, tomato and onion', '1 tsp oil', 'Salad'], steps: ['Cook onion, tomato and capsicum with spices.', 'Add paneer cubes and simmer briefly.', 'Serve with one roti and salad.'] },
  { id: 'egg-curry-roti', meal: 'dinner', name: 'Egg curry + roti', description: 'Egg curry with a single roti serving.', preference: [...EGG], serving: '2 eggs + 1 roti + salad', prep_minutes: 22, calories: 435, protein_g: 22, carbs_g: 42, fat_g: 16, ingredients: ['2 boiled eggs', '1 medium roti', 'Tomato, onion and spices', '1 tsp oil', 'Salad'], steps: ['Prepare a light tomato-onion gravy using measured oil.', 'Add boiled eggs and simmer until hot.', 'Serve with one roti and salad.'] },
  { id: 'chicken-tikka-roti', meal: 'dinner', name: 'Chicken tikka + roti', description: 'Lean-protein dinner with a measured roti portion.', preference: [...NON_VEG], serving: '120 g cooked chicken tikka + 1 roti + salad', prep_minutes: 25, calories: 430, protein_g: 38, carbs_g: 38, fat_g: 11, ingredients: ['Chicken 120 g', 'Curd 1 tbsp', 'Ginger-garlic, lemon and spices', '1 medium roti', 'Salad'], steps: ['Marinate chicken in curd, lemon and spices.', 'Grill or pan-cook until the centre is fully cooked.', 'Serve with one roti and salad.'] },
];

export function getManualFoodById(id: string) {
  return INDIAN_FOODS.find((item) => item.id === id) ?? null;
}
