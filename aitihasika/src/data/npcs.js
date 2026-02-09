// NPC definitions — add new NPCs here
// Positions are normalized (% of screen width/height)

export const NPC_DATA = {
    'merchant': {
        name: 'Vasudeva the Merchant',
        x: 0.16, y: 0.74,
        scale: 0.40,
        chatEnabled: true,
        dialogue: [
            "Welcome to Mohenjo-daro's marketplace, traveler!",
            "We trade pottery, beads, and copper tools with cities along the Indus.",
            "See these standardized weights? Every merchant uses the same system — from Lothal to Harappa.",
            "Our ships sail to Mesopotamia carrying precious carnelian beads. They call our land 'Meluhha'."
        ],
        topic: 'Trade & Commerce',
        fact: 'The Indus Valley Civilization had a remarkably standardized system of weights and measures, using a binary ratio (1, 2, 4, 8, 16...), suggesting a sophisticated and centrally regulated trade network spanning over 1,500 km.',
        knowledgeReward: 3
    },
    'potter': {
        name: 'Kamala the Potter',
        x: 0.68, y: 0.55,
        scale: 0.40,
        chatEnabled: true,
        dialogue: [
            "Good day! Come see my work — the finest painted pottery in the city.",
            "I use a potter's wheel to shape the clay, then paint these geometric patterns by hand.",
            "The pipal leaf design is sacred to our people. You'll see it on seals and pottery alike.",
            "My grandmother taught me this craft. In Mohenjo-daro, skills pass through generations."
        ],
        topic: 'Crafts & Art',
        fact: 'Indus Valley potters used the fast wheel and created distinctive painted pottery with geometric motifs, pipal leaves, and animal designs. Their craft technology was among the most advanced of the ancient world.',
        knowledgeReward: 2
    },
    'elder': {
        name: 'Acharya Sindhu',
        x: 0.19, y: 0.90,
        scale: 0.40,
        chatEnabled: true,
        dialogue: [
            "Ah, a curious soul. Sit with me a moment, young one.",
            "This city was planned with great care — straight streets, brick houses, drainage beneath every lane.",
            "We have no king's palace, no great temple. Our people govern through assembly and shared purpose.",
            "The Great Bath you see to the north — it is for ritual purification. Cleanliness is sacred here.",
            "Remember: a civilization is measured not by its monuments, but by how its humblest citizen lives."
        ],
        topic: 'Urban Planning',
        fact: 'Mohenjo-daro had an advanced urban plan with a grid layout, standardized brick sizes (4:2:1 ratio), covered drains, public wells, and the Great Bath — one of the earliest known public water structures, suggesting ritual importance of water.',
        knowledgeReward: 3
    },
    'child': {
        name: 'Arjun',
        x: 0.49, y: 0.90,
        scale: 0.38,
        chatEnabled: true,
        dialogue: [
            "Hey! You look like you're from far away. Are you from Harappa?",
            "Look at this toy cart I made! My father carved the wheels from clay.",
            "My mother says we have the best drains in the world. Every house has a bathroom!",
            "Want to see something amazing? I found a seal with a unicorn on it near the citadel!"
        ],
        topic: 'Daily Life',
        fact: 'Archaeologists have found terracotta toys — carts, animals, dice, and whistles — at Indus Valley sites, showing that children played with miniature versions of everyday objects. Board games were also popular among adults.',
        knowledgeReward: 2
    }
};
