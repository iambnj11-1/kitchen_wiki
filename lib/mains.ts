import type { Recipe } from './recipes'

// Main dishes copied from the Notion Kitchen Wiki (Dec 2026)
export const mainsRecipes: Recipe[] = [
  {
    "slug": "cheesy-chicken-broccoli-and-rice-casserole",
    "photo": "",
    "name": "Cheesy Chicken, Broccoli, and Rice Casserole",
    "category": "Mains",
    "difficulty": "",
    "time": "—",
    "servings": null,
    "tags": [
      "Instant Pot",
      "Oven",
      "Stovetop",
      "Kid-Friendly"
    ],
    "notes": "Extra creamy version with 2 cups heavy cream",
    "ingredients": [
      {
        "amount": "2 pounds",
        "name": "chicken thighs"
      },
      {
        "amount": "",
        "name": "Garlic pepper seasoning, onion powder, paprika, cayenne, salt"
      },
      {
        "amount": "",
        "name": "Olive oil"
      },
      {
        "amount": "",
        "name": "Butter"
      },
      {
        "amount": "2 cups",
        "name": "dry rice"
      },
      {
        "amount": "2 cups",
        "name": "water (for Instant Pot rice)"
      },
      {
        "amount": "1 teaspoon",
        "name": "salt (for rice)"
      },
      {
        "amount": "1 head",
        "name": "broccoli, about 4 cups florets"
      },
      {
        "amount": "1 pound",
        "name": "Velveeta cheese, cubed"
      },
      {
        "amount": "2 cups",
        "name": "heavy cream"
      }
    ],
    "steps": [
      {
        "title": "Season the chicken",
        "text": "Coat chicken thighs with garlic pepper seasoning, onion powder, paprika, cayenne, salt, and olive oil."
      },
      {
        "title": "Sear the chicken",
        "text": "Heat cast iron skillet until hot before adding oil, for a charred crust. Add butter to the pan, then cook chicken thighs 5 to 7 minutes per side until charred. Set aside."
      },
      {
        "title": "Cook the rice",
        "text": "In the Instant Pot, combine 2 cups rinsed rice with 2 cups water and 1 teaspoon salt. Pressure cook on high for 4 minutes, natural release about 10 minutes."
      },
      {
        "title": "Steam the broccoli",
        "text": "Steam florets in a separate pot until bright green and just tender."
      },
      {
        "title": "Make the cheese sauce",
        "text": "In a saucepan, melt cubed Velveeta into 2 cups heavy cream over low heat, stirring so it doesn't scorch."
      },
      {
        "title": "Combine and bake",
        "text": "Mix chicken, rice, broccoli, and cheese sauce together, spread in a baking dish, and bake at 375 for 20 to 25 minutes until bubbly."
      }
    ],
    "guide": true
  },
  {
    "slug": "fried-fish-shrimp-and-fries",
    "photo": "",
    "name": "Fried Fish, Shrimp & Fries",
    "category": "Mains",
    "difficulty": "Medium",
    "time": "45 min",
    "servings": null,
    "times": [
      {
        "label": "Total",
        "value": "45 min"
      }
    ],
    "tags": [
      "Stovetop",
      "High-Protein"
    ],
    "tagline": "A full fried seafood spread: breaded fish, shrimp, and fries all from one breading station (flour, milk/flaxseed wash, breadcrumbs), fried in batches in the same skillet.",
    "notes": "One breading station for all three; fry in batches, not together.",
    "ingredients": [
      {
        "amount": "",
        "name": "Fish fillets (tilapia or similar)"
      },
      {
        "amount": "",
        "name": "Raw shrimp, peeled and deveined"
      },
      {
        "amount": "2–4",
        "name": "potatoes, cut into fries"
      },
      {
        "amount": "",
        "name": "Arrowroot flour (or all-purpose flour), for dredging"
      },
      {
        "amount": "1 cup",
        "name": "milk + 1 tbsp ground flaxseed, whisked (egg wash substitute)"
      },
      {
        "amount": "",
        "name": "Breadcrumbs, for coating"
      },
      {
        "amount": "",
        "name": "Salt, pepper, garlic powder, to taste"
      },
      {
        "amount": "",
        "name": "Oil, for frying (cast iron skillet)"
      }
    ],
    "steps": [
      {
        "title": "Set up breading station",
        "text": "Flour in one bowl, milk/flaxseed wash in a second, breadcrumbs in a third."
      },
      {
        "title": "Bread the fries first",
        "text": "Dredge fries in flour, dip in milk wash, coat in breadcrumbs."
      },
      {
        "title": "Fry the fries",
        "text": "Fry in hot oil until golden and cooked through, about 8–10 min. Remove and drain."
      },
      {
        "title": "Bread the fish",
        "text": "Same process: flour, wash, breadcrumbs."
      },
      {
        "title": "Fry the fish",
        "text": "3–4 min per side until golden and flaking easily."
      },
      {
        "title": "Bread the shrimp",
        "text": "Same process."
      },
      {
        "title": "Fry the shrimp last",
        "text": "2–3 min total. Shrimp cooks fastest, so it goes in last and comes out hottest."
      },
      {
        "title": "Serve",
        "text": "With Homemade Tartar Sauce and Homemade Cocktail Sauce."
      }
    ],
    "tips": [
      "Order matters: fries, then fish, then shrimp, by cook time and food safety (raw seafood last minimizes cross-contamination risk to other food in the oil).",
      "Pairs with Homemade Tartar Sauce and Homemade Cocktail Sauce."
    ],
    "guide": true
  },
  {
    "slug": "homemade-lo-mein",
    "photo": "",
    "name": "Homemade Lo Mein",
    "category": "Mains",
    "difficulty": "Easy",
    "time": "20 min",
    "servings": null,
    "times": [
      {
        "label": "Total",
        "value": "20 min"
      }
    ],
    "tags": [
      "Stovetop",
      "Quick"
    ],
    "tagline": "A quick noodle stir-fry using ramen noodles in place of traditional lo mein noodles. Closer in texture than spaghetti and holds sauce well.",
    "notes": "Ramen noodle swap for lo mein noodles.",
    "ingredients": [
      {
        "amount": "2",
        "name": "packs ramen noodles (seasoning packet discarded)"
      },
      {
        "amount": "",
        "name": "Protein of choice (chicken, beef, shrimp, etc.)"
      },
      {
        "amount": "",
        "name": "Frozen mixed vegetables (broccoli, cauliflower, carrots) or fresh veg on hand"
      },
      {
        "amount": "2 tbsp",
        "name": "soy sauce"
      },
      {
        "amount": "1 tsp",
        "name": "sesame oil"
      },
      {
        "amount": "1 tsp",
        "name": "brown sugar or honey"
      },
      {
        "amount": "1 clove",
        "name": "garlic, minced (or garlic powder)"
      },
      {
        "amount": "",
        "name": "Splash of water, to loosen sauce if needed"
      },
      {
        "amount": "1–2 tbsp",
        "name": "oil, for the pan"
      }
    ],
    "steps": [
      {
        "title": "Cook the noodles",
        "text": "Boil ramen noodles 2–3 minutes, slightly underdone since they'll finish in the sauce. Drain and rinse with cold water."
      },
      {
        "title": "Mix the sauce",
        "text": "Stir together soy sauce, sesame oil, brown sugar, and garlic in a small bowl. Set aside."
      },
      {
        "title": "Cook the protein",
        "text": "Heat oil in a skillet over high heat. Stir-fry protein until cooked through, moving constantly. Remove and set aside."
      },
      {
        "title": "Stir-fry the vegetables",
        "text": "Same pan, same oil. Add frozen or fresh veg, stir-fry a few minutes until heated through with a little bite left, not mushy."
      },
      {
        "title": "Combine",
        "text": "Return protein to the pan with the vegetables."
      },
      {
        "title": "Add noodles and sauce",
        "text": "Toss in the cooked noodles, pour sauce over everything."
      },
      {
        "title": "Toss to coat",
        "text": "Stir-fry 30–60 seconds until noodles are evenly coated and everything is hot."
      }
    ],
    "tips": [
      "Ramen is the best spaghetti substitute for lo mein: closer texture and holds sauce better.",
      "Sauce is a finishing sauce, mixed once and added at the end, not cooked down separately."
    ],
    "guide": true
  },
  {
    "slug": "instant-pot-chicken-and-dumplings",
    "photo": "",
    "name": "Instant Pot Chicken & Dumplings",
    "category": "Mains",
    "difficulty": "Easy",
    "time": "40 min",
    "servings": 6,
    "yield": "6 servings",
    "times": [
      {
        "label": "Prep",
        "value": "10 min"
      },
      {
        "label": "Cook",
        "value": "30 min"
      }
    ],
    "tags": [
      "Instant Pot",
      "Kid-Friendly"
    ],
    "notes": "",
    "ingredients": [
      {
        "amount": "3",
        "name": "boneless, skinless chicken breasts"
      },
      {
        "amount": "1 (12 oz)",
        "name": "bag frozen mixed vegetables (peas and carrots)"
      },
      {
        "amount": "1/2",
        "name": "onion, chopped"
      },
      {
        "amount": "2 (10.5 oz)",
        "name": "cans cream of chicken soup"
      },
      {
        "amount": "2 cups",
        "name": "chicken broth"
      },
      {
        "amount": "1 tsp",
        "name": "garlic salt"
      },
      {
        "amount": "1/2 tsp",
        "name": "poultry seasoning"
      },
      {
        "amount": "1 tsp",
        "name": "salt"
      },
      {
        "amount": "1/2 tsp",
        "name": "black pepper"
      },
      {
        "amount": "1 can",
        "name": "refrigerated biscuits (10 count)"
      }
    ],
    "steps": [
      {
        "title": "Add the broth",
        "text": "Pour chicken broth into the Instant Pot."
      },
      {
        "title": "Add chicken and vegetables",
        "text": "Add chicken breasts, frozen vegetables, onion, garlic salt, poultry seasoning, salt, and pepper."
      },
      {
        "title": "Top with soup",
        "text": "Spoon cream of chicken soup over the top. Do not stir."
      },
      {
        "title": "Pressure cook",
        "text": "Lock lid, seal valve. Cook on High Pressure for 25 minutes."
      },
      {
        "title": "Quick release",
        "text": "Quick release. Remove lid."
      },
      {
        "title": "Shred the chicken",
        "text": "Take out chicken, shred with two forks, return to pot and stir."
      },
      {
        "title": "Add the biscuits",
        "text": "Cut each biscuit into 4 pieces, place on top of mixture."
      },
      {
        "title": "Cook the dumplings",
        "text": "Close lid, cook on High Pressure for 4 minutes."
      },
      {
        "title": "Release and serve",
        "text": "Quick release, stir gently, serve warm."
      }
    ],
    "tips": [
      "For thicker dumplings, let sit 5 minutes before serving.",
      "Rotisserie chicken can be used to save time. Reduce first cook time to 10 minutes.",
      "Add extra broth for a thinner, soup-like consistency."
    ],
    "guide": true
  },
  {
    "slug": "instant-pot-chili",
    "photo": "/images/chili-step-05.png",
    "name": "Instant Pot Chili",
    "category": "Mains",
    "difficulty": "Easy",
    "time": "35 min",
    "servings": null,
    "times": [
      {
        "label": "Prep",
        "value": "10 min"
      },
      {
        "label": "Cook",
        "value": "15 min"
      },
      {
        "label": "Release",
        "value": "10 min"
      }
    ],
    "tags": [
      "Instant Pot",
      "High-Protein",
      "Meal Prep"
    ],
    "tagline": "Building on a classic chili base, pressure cooking speeds things up while still getting that long-simmered flavor.",
    "notes": "Uses pantry tomato sauce, beans, corn, and spice cabinet staples.",
    "ingredients": [
      {
        "amount": "1 lb",
        "name": "ground meat (beef, turkey, or a mix)"
      },
      {
        "amount": "1",
        "name": "onion, diced"
      },
      {
        "amount": "1",
        "name": "bell pepper, diced"
      },
      {
        "amount": "1–2",
        "name": "celery stalks, diced"
      },
      {
        "amount": "1 jar",
        "name": "tomato sauce"
      },
      {
        "amount": "1 can",
        "name": "pinto beans, drained"
      },
      {
        "amount": "1 can",
        "name": "corn, drained (optional)"
      },
      {
        "amount": "1 cup",
        "name": "beef broth or water"
      },
      {
        "amount": "1 tsp",
        "name": "chili powder"
      },
      {
        "amount": "1 tsp",
        "name": "cumin"
      },
      {
        "amount": "1 tsp",
        "name": "garlic powder"
      },
      {
        "amount": "1 tsp",
        "name": "onion powder"
      },
      {
        "amount": "½ tsp",
        "name": "smoked paprika"
      },
      {
        "amount": "",
        "name": "Salt & pepper, to taste"
      },
      {
        "amount": "",
        "name": "Pinch of Slap Ya Mama, optional for a kick"
      }
    ],
    "steps": [
      {
        "title": "Brown the meat",
        "text": "Set Instant Pot to Sauté, brown and crumble the ground meat until no pink remains. Drain excess fat.",
        "photos": [
          {
            "src": "/images/chili-step-01.png",
            "caption": "Beef and onion browning"
          }
        ]
      },
      {
        "title": "Sauté the veggies",
        "text": "Add diced onion, bell pepper, and celery to the pot. Cook 3–4 minutes until softened."
      },
      {
        "title": "Deglaze",
        "text": "Pour in a splash of the broth, scraping up any browned bits from the bottom to prevent a \"burn\" error."
      },
      {
        "title": "Add everything else",
        "text": "Stir in tomato sauce, beans, corn, remaining broth, and all seasonings.",
        "photos": [
          {
            "src": "/images/chili-step-03.png",
            "caption": "Tomatoes, beans, and broth added"
          }
        ]
      },
      {
        "title": "Pressure cook",
        "text": "Seal lid, set to high pressure, 15 minutes."
      },
      {
        "title": "Natural release",
        "text": "Let sit 10 minutes before manually venting the rest."
      },
      {
        "title": "Stir and taste",
        "text": "Adjust seasoning, add more Slap Ya Mama or hot sauce if you want more heat."
      },
      {
        "title": "Serve",
        "text": "Top with shredded cheese, sour cream, or diced onion if desired."
      }
    ],
    "tips": [
      "Fully covered by pantry spice cabinet: cumin, chili powder, garlic powder, onion powder, smoked paprika, Slap Ya Mama."
    ],
    "guide": true
  },
  {
    "slug": "instant-pot-lasagna-soup",
    "photo": "",
    "name": "Instant Pot Lasagna Soup",
    "category": "Mains",
    "difficulty": "Easy",
    "time": "45 min",
    "servings": 6,
    "yield": "6–8 servings",
    "times": [
      {
        "label": "Prep",
        "value": "15 min"
      },
      {
        "label": "Total",
        "value": "45 min"
      }
    ],
    "tags": [
      "Instant Pot",
      "Meal Prep"
    ],
    "notes": "",
    "ingredients": [
      {
        "amount": "1.5 lbs",
        "name": "ground beef"
      },
      {
        "amount": "1 tbsp",
        "name": "olive oil (if needed)"
      },
      {
        "amount": "1",
        "name": "onion, diced"
      },
      {
        "amount": "4 cloves",
        "name": "garlic, minced"
      },
      {
        "amount": "2 tbsp",
        "name": "tomato paste"
      },
      {
        "amount": "1 can (28 oz)",
        "name": "crushed tomatoes"
      },
      {
        "amount": "1 can (14.5 oz)",
        "name": "diced tomatoes"
      },
      {
        "amount": "4 cups",
        "name": "beef broth"
      },
      {
        "amount": "2 tsp",
        "name": "Italian seasoning"
      },
      {
        "amount": "1 tsp",
        "name": "basil"
      },
      {
        "amount": "1 tsp",
        "name": "oregano"
      },
      {
        "amount": "",
        "name": "Salt and pepper"
      },
      {
        "amount": "8–10",
        "name": "lasagna noodles, broken into pieces"
      },
      {
        "amount": "1 cup",
        "name": "ricotta cheese"
      },
      {
        "amount": "1 cup",
        "name": "shredded mozzarella"
      },
      {
        "amount": "½ cup",
        "name": "parmesan"
      }
    ],
    "steps": [
      {
        "title": "Brown the beef",
        "text": "Sauté beef until browned. Drain excess grease."
      },
      {
        "title": "Add onion and garlic",
        "text": "Add onion and garlic. Cook 2 minutes."
      },
      {
        "title": "Add tomato paste and seasonings",
        "text": "Add tomato paste and seasonings. Stir."
      },
      {
        "title": "Add tomatoes and broth",
        "text": "Add tomatoes and broth. Scrape bottom."
      },
      {
        "title": "Add the noodles",
        "text": "Break noodles into pieces, place on top. Do not stir deeply."
      },
      {
        "title": "Pressure cook",
        "text": "Pressure cook 5 minutes."
      },
      {
        "title": "Quick release",
        "text": "Quick release carefully."
      },
      {
        "title": "Add the cheese",
        "text": "Stir in cheeses or add a scoop of ricotta/mozzarella to each bowl."
      }
    ],
    "tips": [
      "Add spinach at the end for a lasagna-with-greens vibe."
    ],
    "guide": true
  },
  {
    "slug": "loaded-shrimp-and-broccoli-baked-potatoes",
    "photo": "",
    "name": "Loaded Shrimp & Broccoli Baked Potatoes",
    "category": "Mains",
    "difficulty": "Medium",
    "time": "50 min",
    "servings": null,
    "times": [
      {
        "label": "Total",
        "value": "50 min"
      }
    ],
    "tags": [
      "High-Protein"
    ],
    "tagline": "Twice-baked russet potatoes stuffed with a creamy potato mixture, chopped shrimp, and broccoli, topped with whole shrimp, bacon, and chives. Air-fried from raw for a crisp skin.",
    "notes": "Air-fry the potatoes from raw for the crispest skin. Broccoli folds into the filling.",
    "ingredients": [
      {
        "group": "Potatoes & Filling",
        "amount": "2",
        "name": "russet potatoes"
      },
      {
        "group": "Potatoes & Filling",
        "amount": "3 tbsp",
        "name": "heavy whipping cream"
      },
      {
        "group": "Potatoes & Filling",
        "amount": "1 tbsp",
        "name": "butter"
      },
      {
        "group": "Potatoes & Filling",
        "amount": "1 tbsp",
        "name": "sour cream"
      },
      {
        "group": "Potatoes & Filling",
        "amount": "3/4 tsp",
        "name": "salt"
      },
      {
        "group": "Potatoes & Filling",
        "amount": "1/2 tsp",
        "name": "garlic powder"
      },
      {
        "group": "Potatoes & Filling",
        "amount": "1 to 1.5 cups",
        "name": "broccoli florets, chopped small"
      },
      {
        "group": "Shrimp",
        "amount": "10",
        "name": "shrimp, peeled and deveined"
      },
      {
        "group": "Shrimp",
        "amount": "1/2 tsp",
        "name": "smoked paprika"
      },
      {
        "group": "Shrimp",
        "amount": "1/2 tsp",
        "name": "salt"
      },
      {
        "group": "Shrimp",
        "amount": "1/2 tsp",
        "name": "garlic powder"
      },
      {
        "group": "Shrimp",
        "amount": "1 tbsp",
        "name": "olive oil, for the skillet"
      },
      {
        "group": "Assembly",
        "amount": "1 oz",
        "name": "bacon, cooked and crumbled"
      },
      {
        "group": "Assembly",
        "amount": "2 tbsp",
        "name": "sour cream"
      },
      {
        "group": "Assembly",
        "amount": "1 tsp",
        "name": "chives"
      },
      {
        "group": "Assembly",
        "amount": "",
        "name": "Oil and coarse salt, for the potato skins"
      }
    ],
    "steps": [
      {
        "title": "Air-fry the potatoes",
        "text": "Rinse the russets, poke a few holes, pat dry, then rub with oil and coarse salt. Air fry at 400F for 40 to 50 min, no foil, flipping once halfway. Done when a fork slides in easily or the inside reads about 205F."
      },
      {
        "title": "Cook the shrimp",
        "text": "Season the shrimp with smoked paprika, salt, and garlic powder. Heat olive oil in a skillet over medium and cook 3 to 4 min until opaque. Set 1 to 2 whole shrimp aside for topping; roughly chop the rest."
      },
      {
        "title": "Cook the broccoli",
        "text": "Steam or saute the chopped florets until bright green and just tender, about 3 to 4 min. Keep them small so they fold into the filling evenly."
      },
      {
        "title": "Scoop",
        "text": "Cut the potatoes in half and scoop the flesh into a bowl, leaving about 1/4 inch inside the skin so the shells stay sturdy. Mix the flesh with heavy whipping cream, butter, sour cream, garlic powder, salt, the chopped shrimp, and the broccoli."
      },
      {
        "title": "Crisp the shells (optional)",
        "text": "Brush the empty shells inside and out with butter or oil, then air fry 4 to 5 min at 400F."
      },
      {
        "title": "Stuff and brown",
        "text": "Fill the shells and air fry the stuffed halves 4 to 5 min at 400F to brown the tops."
      },
      {
        "title": "Top and serve",
        "text": "Finish with the whole shrimp, crumbled bacon, chives, and a dollop of sour cream."
      }
    ],
    "tips": [
      "Air-frying from raw gives the crispest skin; an Instant Pot steams the potato and leaves the skin soft, so finish with dry heat if you go that route.",
      "Leave a 1/4 inch layer of potato in the shell so it does not tear when stuffed.",
      "Get the shrimp and broccoli ready while the potatoes air fry so everything comes together at the end."
    ],
    "guide": true
  },
  {
    "slug": "melt-in-your-mouth-instant-pot-beef-brisket-point",
    "photo": "",
    "name": "Melt-in-Your-Mouth Instant Pot Beef Brisket Point",
    "category": "Mains",
    "difficulty": "Medium",
    "time": "1 hr 45 min",
    "servings": null,
    "times": [
      {
        "label": "Prep",
        "value": "10 min"
      },
      {
        "label": "Cook",
        "value": "75 min"
      },
      {
        "label": "Release",
        "value": "20 min"
      }
    ],
    "tags": [
      "Instant Pot",
      "Meal Prep",
      "Freezer-Friendly"
    ],
    "tagline": "Adding sliced onions and beef bouillon creates a deeply savory, umami-rich broth that braises the brisket point under high pressure, breaking down tough connective tissue until it is fall-apart tender.",
    "notes": "",
    "ingredients": [
      {
        "amount": "2.14 lb",
        "name": "beef brisket point"
      },
      {
        "amount": "1",
        "name": "large yellow or white onion, sliced into thick wedges"
      },
      {
        "amount": "1 cup",
        "name": "water mixed with 1 tbsp beef bouillon powder"
      },
      {
        "amount": "1 tbsp",
        "name": "olive oil or butter"
      },
      {
        "amount": "",
        "name": "Seasonings: salt, black pepper, garlic powder, onion powder (or favorite dry rub)"
      },
      {
        "amount": "",
        "name": "Optional: 1–2 tbsp Worcestershire sauce or 2 cloves minced garlic"
      }
    ],
    "steps": [
      {
        "title": "Season the brisket",
        "text": "Pat dry, season all sides generously."
      },
      {
        "title": "Sear the meat (Sauté mode)",
        "text": "Brown 3–4 min per side until deep crust forms. Remove and set aside."
      },
      {
        "title": "Sauté the onions & scrape the pot",
        "text": "Soften onions 2–3 min, pour in 1/2 cup bouillon broth, scrape up browned bits."
      },
      {
        "title": "Assemble the pot",
        "text": "Pour in remaining broth, place brisket on top of onions directly in liquid. No trivet needed."
      },
      {
        "title": "Pressure cook",
        "text": "High Pressure for 75 minutes."
      },
      {
        "title": "Natural pressure release",
        "text": "Leave pot alone for 20 minutes. Do not quick release."
      },
      {
        "title": "Quick release & rest",
        "text": "Vent remaining steam, rest brisket 10 minutes."
      },
      {
        "title": "Shred & serve",
        "text": "Shred with two forks, toss back into pot with onions and pan juices."
      }
    ],
    "guide": true
  },
  {
    "slug": "oven-roasted-chicken-thighs",
    "photo": "",
    "name": "Oven-Roasted Chicken Thighs",
    "category": "Mains",
    "difficulty": "Easy",
    "time": "30 min",
    "servings": null,
    "times": [
      {
        "label": "Prep",
        "value": "5 min"
      },
      {
        "label": "Cook",
        "value": "20–25 min"
      }
    ],
    "tags": [
      "Oven",
      "High-Protein",
      "Meal Prep"
    ],
    "notes": "",
    "ingredients": [
      {
        "amount": "2–3 lbs",
        "name": "boneless, skinless chicken thighs"
      },
      {
        "amount": "2 tbsp",
        "name": "oil"
      },
      {
        "amount": "1 tsp",
        "name": "salt"
      },
      {
        "amount": "1 tsp",
        "name": "black pepper"
      },
      {
        "amount": "1 tsp",
        "name": "garlic powder"
      },
      {
        "amount": "1 tsp",
        "name": "onion powder"
      },
      {
        "amount": "1 tsp",
        "name": "paprika"
      }
    ],
    "steps": [
      {
        "title": "Preheat the oven and pan",
        "text": "Preheat oven to 450°F with the sheet pan inside."
      },
      {
        "title": "Season the chicken",
        "text": "Toss chicken thighs with oil and seasonings."
      },
      {
        "title": "Arrange on the hot pan",
        "text": "Carefully remove hot sheet pan, arrange chicken in a single layer."
      },
      {
        "title": "Bake",
        "text": "Bake 20–25 minutes."
      },
      {
        "title": "Broil to finish",
        "text": "Broil last 2–4 minutes for extra color/char."
      }
    ],
    "tips": [
      "The hot, preheated sheet pan is the secret: chicken starts browning on contact.",
      "Substitutions: paprika → chili powder/Cajun; oil → melted butter.",
      "Approx per thigh: 200–250 cal, 22–26g protein, 10–14g fat."
    ],
    "makeAhead": [
      "Storage: refrigerate up to 4 days, freeze up to 3 months."
    ],
    "guide": true
  },
  {
    "slug": "sloppy-joe-style",
    "photo": "",
    "name": "Sloppy Joe Style",
    "category": "Mains",
    "difficulty": "Easy",
    "time": "15 min",
    "servings": null,
    "times": [
      {
        "label": "Total",
        "value": "15 min"
      }
    ],
    "tags": [
      "Stovetop",
      "Quick"
    ],
    "tagline": "A quick, classic skillet meal: browned ground meat simmered in a sweet-tangy tomato sauce with a Cajun kick, spooned onto bread.",
    "notes": "Uses pantry tomato sauce as the base.",
    "ingredients": [
      {
        "amount": "1 lb",
        "name": "ground meat"
      },
      {
        "amount": "¾ cup",
        "name": "tomato sauce"
      },
      {
        "amount": "1 tbsp",
        "name": "brown sugar"
      },
      {
        "amount": "1 tsp",
        "name": "mustard"
      },
      {
        "amount": "",
        "name": "Splash Worcestershire sauce"
      },
      {
        "amount": "1/2 tsp",
        "name": "onion powder"
      },
      {
        "amount": "1/2 tsp",
        "name": "garlic powder"
      },
      {
        "amount": "1/4 tsp",
        "name": "smoked paprika"
      },
      {
        "amount": "",
        "name": "Pinch of Slap Ya Mama Cajun seasoning (or salt, to taste)"
      },
      {
        "amount": "",
        "name": "Black pepper, to taste"
      },
      {
        "amount": "",
        "name": "Bread or buns"
      }
    ],
    "steps": [
      {
        "title": "Brown the meat",
        "text": "Cook and crumble ground meat in a skillet until no pink remains. Drain fat."
      },
      {
        "title": "Build the sauce",
        "text": "Add tomato sauce, brown sugar, mustard, and Worcestershire."
      },
      {
        "title": "Season",
        "text": "Stir in onion powder, garlic powder, smoked paprika, and a pinch of Slap Ya Mama. Add black pepper to taste."
      },
      {
        "title": "Simmer",
        "text": "Cook 8–10 min until thickened."
      },
      {
        "title": "Taste and adjust",
        "text": "Add a touch more Slap Ya Mama if you want more kick."
      },
      {
        "title": "Serve",
        "text": "Spoon onto bread."
      }
    ],
    "guide": true
  },
  {
    "slug": "tender-instant-pot-pork-chops-with-gravy",
    "photo": "",
    "name": "Tender Instant Pot Pork Chops with Gravy",
    "category": "Mains",
    "difficulty": "Easy",
    "time": "25 min",
    "servings": null,
    "times": [
      {
        "label": "Prep",
        "value": "5 min"
      },
      {
        "label": "Cook + release",
        "value": "20 min"
      }
    ],
    "tags": [
      "Instant Pot",
      "High-Protein",
      "Meal Prep"
    ],
    "tagline": "Lean center cut chops turn juicy and tender here without ever going \"fall-apart\". The trick is a short pressure time plus a slow natural release so the juices settle back into the meat instead of blasting out.",
    "notes": "Lean center cut: short pressure time + natural release keeps it juicy instead of stringy.",
    "ingredients": [
      {
        "amount": "4",
        "name": "boneless center cut pork loin chops (thawed)"
      },
      {
        "amount": "",
        "name": "Salt, pepper, garlic powder, to taste"
      },
      {
        "amount": "1 tbsp",
        "name": "oil"
      },
      {
        "amount": "1 cup",
        "name": "chicken broth"
      },
      {
        "amount": "1",
        "name": "packet (or homemade) brown gravy base, optional"
      }
    ],
    "steps": [
      {
        "title": "Season the chops",
        "text": "Salt, pepper, and garlic powder on both sides."
      },
      {
        "title": "Sear",
        "text": "Set to Sauté, add oil, sear chops 2 min per side until browned. Don't cook through. This is just for color and flavor."
      },
      {
        "title": "Deglaze",
        "text": "Pour in the broth, scraping up the browned bits from the bottom. This prevents a \"burn\" error and builds the gravy base."
      },
      {
        "title": "Nestle chops in liquid",
        "text": "Return chops directly into the broth. No trivet needed here, they should sit in the liquid."
      },
      {
        "title": "Pressure cook",
        "text": "Seal lid, high pressure, 4–5 minutes."
      },
      {
        "title": "Natural release",
        "text": "Let sit 10 minutes before opening the valve. This is what keeps the meat from turning tough or stringy."
      },
      {
        "title": "Rest",
        "text": "Let chops rest 5 more minutes in the gravy before serving."
      }
    ],
    "guide": true
  },
  {
    "slug": "tender-pork-chops-with-homemade-gravy",
    "photo": "",
    "name": "Tender Pork Chops with Homemade Gravy",
    "category": "Mains",
    "difficulty": "Medium",
    "time": "20 min",
    "servings": null,
    "times": [
      {
        "label": "Prep",
        "value": "5 min"
      },
      {
        "label": "Cook",
        "value": "15 min"
      }
    ],
    "tags": [
      "Stovetop",
      "Kid-Friendly"
    ],
    "notes": "",
    "ingredients": [
      {
        "amount": "",
        "name": "Pork chops"
      },
      {
        "amount": "",
        "name": "Salt & pepper"
      },
      {
        "amount": "",
        "name": "Garlic powder (optional)"
      },
      {
        "amount": "2 tbsp",
        "name": "butter"
      },
      {
        "amount": "2 tbsp",
        "name": "flour"
      },
      {
        "amount": "1½ cups",
        "name": "water or broth"
      }
    ],
    "steps": [
      {
        "title": "Pat dry",
        "text": "Pat pork chops dry."
      },
      {
        "title": "Preheat the skillet",
        "text": "Preheat a skillet over medium-high heat."
      },
      {
        "title": "Season",
        "text": "Season with salt, pepper, and garlic powder."
      },
      {
        "title": "Sear the chops",
        "text": "Cook in a hot skillet 3–4 minutes per side."
      },
      {
        "title": "Set aside",
        "text": "Remove pork chops and set aside."
      },
      {
        "title": "Start the roux",
        "text": "In same skillet, add butter and flour."
      },
      {
        "title": "Stir",
        "text": "Stir 1 minute."
      },
      {
        "title": "Add the liquid",
        "text": "Slowly whisk in water or broth."
      },
      {
        "title": "Season the gravy",
        "text": "Season with salt and pepper."
      },
      {
        "title": "Simmer",
        "text": "Simmer until thick."
      },
      {
        "title": "Finish in the gravy",
        "text": "Return pork chops to gravy for 2–3 minutes."
      }
    ],
    "tips": [
      "Let the pork chops finish in the gravy. That's what keeps them nice and tender.",
      "Approx. 300–400 calories per serving."
    ],
    "guide": true
  }
]
