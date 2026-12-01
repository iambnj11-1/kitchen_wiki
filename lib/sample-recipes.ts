import type { Recipe } from './recipes'

// Demo recipes shown only until the Notion sync has produced data/recipes.json
export const sampleRecipes: Omit<Recipe,'slug'>[] = [
  {
    name: 'Instant Pot Chili', category: 'Mains', difficulty: 'Easy', time: '45 min', servings: 6,
    tags: ['Instant Pot', 'High-Protein', 'Meal Prep', 'Freezer-Friendly'],
    notes: 'A cozy, deeply savory weeknight chili with a little cocoa for warmth. Even better the next day.',
    photo: '/images/chili-step-05.png',
    ingredients: [
      { name: 'Ground beef', amount: '1 lb' }, { name: 'Yellow onion', amount: '1, diced' }, { name: 'Garlic', amount: '2 cloves, minced' },
      { name: 'Chili powder', amount: '2 tbsp' }, { name: 'Ground cumin', amount: '1 tsp' }, { name: 'Crushed tomatoes', amount: '1 can (28 oz)' },
      { name: 'Kidney beans', amount: '2 cans, drained' }, { name: 'Beef broth', amount: '1 cup' }, { name: 'Salt & pepper', amount: 'To taste' },
    ],
    steps: [
      { title: 'Brown', text: 'Set the Instant Pot to sauté. Brown the beef with onion, breaking it into small pieces. Drain excess fat if needed.', photos: [{ src: '/images/chili-step-01.png', caption: 'Beef and onion browning' }] },
      { title: 'Season', text: 'Stir in garlic, chili powder, cumin, salt, and pepper. Cook until fragrant, about 30 seconds.', photos: [{ src: '/images/chili-step-02.png', caption: 'Garlic and spices over the browned beef' }] },
      { title: 'Build the chili', text: 'Add tomatoes, beans, and broth. Stir well, scraping up any browned bits from the bottom.', photos: [{ src: '/images/chili-step-03.png', caption: 'Tomatoes, beans, and broth added' }] },
      { title: 'Pressure cook', text: 'Seal the lid and cook on High Pressure for 18 minutes. Let pressure release naturally for 10 minutes, then carefully quick-release.', photos: [{ src: '/images/chili-step-04.png', caption: 'Pressure cooker lid locked' }] },
      { title: 'Serve', text: 'Taste and adjust seasoning. Serve warm with your favorite toppings.', photos: [{ src: '/images/chili-step-05.png', caption: 'A bowl of chili with fresh toppings' }] }
    ],
  },
  {
    name: 'Cheesy Chicken, Broccoli and Rice Casserole', category: 'Mains', difficulty: 'Easy', time: '55 min', servings: 6,
    tags: ['Oven', 'Kid-Friendly', 'Make-Ahead', 'High-Protein'],
    notes: 'Freshly shredded cheddar makes the smoothest, meltiest top. Assemble this cozy family favorite up to a day ahead.',
    photo: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=1600&q=85',
    ingredients: [
      { name: 'Cooked chicken', amount: '2 cups, shredded' }, { name: 'Broccoli florets', amount: '2 cups' }, { name: 'Long-grain rice', amount: '1 cup, uncooked' },
      { name: 'Chicken broth', amount: '2 cups' }, { name: 'Milk', amount: '1 cup' }, { name: 'Cream of chicken soup', amount: '1 can' },
      { name: 'Sharp cheddar', amount: '1½ cups, shredded' }, { name: 'Garlic powder', amount: '½ tsp' }, { name: 'Salt & black pepper', amount: 'To taste' },
    ],
    steps: [
      { title: 'Prep', text: 'Heat the oven to 375°F. Lightly grease a 9 × 13-inch baking dish and gather your ingredients.' },
      { title: 'Mix', text: 'Whisk broth, milk, cream of chicken soup, garlic powder, salt, and pepper in a large bowl until smooth.' },
      { title: 'Fill the dish', text: 'Stir in uncooked rice, chicken, broccoli, and half the cheddar. Pour into the baking dish and cover tightly with foil.' },
      { title: 'Bake', text: 'Bake for 40 minutes, until the rice is tender. Remove the foil, scatter the remaining cheddar over the top, and bake 10 minutes more.' },
      { title: 'Rest', text: 'Let the casserole rest for 5 minutes before serving so everything settles into cozy, cheesy goodness.' },
    ],
  },
  {
    name: 'Basic Rustic Loaf (Rosemary Garlic Thyme)', category: 'Baked Goods & Breads', difficulty: 'Medium', time: '3 hr 30 min', servings: 10,
    tags: ['Oven', 'Make-Ahead', 'Freezer-Friendly'],
    notes: 'Rosemary, garlic, and thyme make this loaf smell like a little neighborhood bakery. Let the dough rise somewhere warm and draft-free.',
    photo: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1400&q=85',
    ingredients: [
      { name: 'Bread flour', amount: '3 cups' }, { name: 'Fine salt', amount: '1½ tsp' }, { name: 'Instant yeast', amount: '1 tsp' }, { name: 'Warm water', amount: '1½ cups' },
      { name: 'Olive oil', amount: '1 tbsp' }, { name: 'Fresh rosemary', amount: '1 tbsp, chopped' }, { name: 'Garlic', amount: '2 cloves, grated' }, { name: 'Fresh thyme', amount: '1 tsp leaves' },
    ],
    steps: [
      { title: 'Mix', text: 'Whisk flour, salt, and yeast in a large bowl. Stir in warm water and olive oil until a shaggy dough forms.' },
      { title: 'Rise', text: 'Fold in rosemary, garlic, and thyme. Cover and let rise until doubled, about 2 hours.' },
      { title: 'Shape', text: 'Turn dough onto a floured surface. Shape into a round loaf, cover, and rest for 30 minutes.' },
      { title: 'Heat the oven', text: 'Heat oven to 450°F with a covered Dutch oven inside. Carefully lower the dough into the hot pot.' },
      { title: 'Bake', text: 'Cover and bake 30 minutes. Uncover and bake 12–15 minutes more until deeply golden. Cool before slicing.' },
    ],
  },
  {
    name: 'Loaded Shrimp & Broccoli Baked Potatoes', category: 'Mains', difficulty: 'Medium', time: '1 hr', servings: 4,
    tags: ['Oven', 'High-Protein', 'Quick', 'Kid-Friendly'],
    notes: 'Finish with lime and a little hot sauce for a Tex-Mex-ish kick. Microwave the potatoes to get dinner on the table faster.',
    photo: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=1400&q=85',
    ingredients: [
      { name: 'Russet potatoes', amount: '4 large' }, { name: 'Peeled shrimp', amount: '1 lb' }, { name: 'Broccoli florets', amount: '2 cups' }, { name: 'Olive oil', amount: '2 tbsp, divided' },
      { name: 'Smoked paprika', amount: '1 tsp' }, { name: 'Garlic powder', amount: '½ tsp' }, { name: 'Cheddar', amount: '1 cup, shredded' }, { name: 'Sour cream', amount: '½ cup' },
      { name: 'Green onions', amount: '2, sliced' }, { name: 'Lime wedges', amount: 'To serve' },
    ],
    steps: [
      { title: 'Bake the potatoes', text: 'Heat oven to 425°F. Prick potatoes all over, rub with a little oil and salt, and bake until tender, about 50 minutes.' },
      { title: 'Steam', text: 'Steam broccoli until bright green and just tender, about 4 minutes. Set aside.' },
      { title: 'Cook the shrimp', text: 'Toss shrimp with remaining oil, paprika, garlic powder, salt, and pepper. Sear in a hot skillet for 2 minutes per side.' },
      { title: 'Load them up', text: 'Split each potato and fluff the inside with a fork. Add broccoli, shrimp, and a generous handful of cheddar.' },
      { title: 'Finish', text: 'Return to the oven for 3–5 minutes to melt the cheese. Finish with sour cream, green onions, and lime.' },
    ],
  },
  {
    name: 'How to knead bread dough in a food processor', category: 'Techniques & Skills', difficulty: 'Easy', time: '12 min', servings: 1,
    tags: ['Quick', 'Make-Ahead'],
    notes: 'Use short pulses and let the machine do the heavy work. Stop as soon as the dough is smooth and elastic.',
    photo: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=1400&q=85',
    ingredients: [
      { name: 'Bread flour', amount: '3 cups' }, { name: 'Warm water', amount: '1 cup' }, { name: 'Instant yeast', amount: '2 tsp' },
      { name: 'Fine salt', amount: '1 tsp' }, { name: 'Olive oil', amount: '1 tbsp' },
    ],
    steps: [
      { title: 'Prep', text: 'Fit the food processor with its dough blade. Add the flour, yeast, and salt to the work bowl.' },
      { title: 'Add', text: 'With the motor running, pour in warm water and olive oil through the feed tube.' },
      { title: 'Pulse', text: 'Process in short bursts until the dough gathers into a soft ball, about 45 seconds total.' },
      { title: 'Check', text: 'Pinch the dough. If it feels dry, add water a teaspoon at a time; if sticky, add flour a tablespoon at a time.' },
      { title: 'Finish', text: 'Turn the dough onto a lightly floured surface and knead by hand for 2 minutes before its first rise.' },
    ],
  },
  {
    name: 'Homemade all-purpose cleaner', category: 'Home & Non-Food', difficulty: 'Easy', time: '5 min', servings: 1,
    tags: ['No-Cook', 'Quick'],
    notes: 'A simple everyday spray for sealed counters and other non-porous surfaces. Label the bottle and avoid natural stone.',
    photo: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=1400&q=85',
    ingredients: [
      { name: 'Warm water', amount: '2 cups' }, { name: 'White vinegar', amount: '½ cup' },
      { name: 'Dish soap', amount: '1 tsp' }, { name: 'Spray bottle', amount: '1 clean bottle' },
    ],
    steps: [
      { title: 'Clean the bottle', text: 'Wash and rinse a reusable spray bottle. Make sure it is completely free of other cleaners.' },
      { title: 'Measure', text: 'Add the warm water and white vinegar to the bottle using a small funnel.' },
      { title: 'Mix', text: 'Add the dish soap gently so it does not foam too much.' },
      { title: 'Label', text: 'Secure the spray top, swirl to combine, and label the bottle with the ingredients and date.' },
      { title: 'Use safely', text: 'Spray onto sealed, non-porous surfaces and wipe clean. Do not use on marble, granite, or other natural stone.' },
    ],
  },
]
