import * as THREE from "three";
import { MTLLoader } from "three/addons/loaders/MTLLoader.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";

import { CLIFF_BASE_Z, CLIFF_WALL_OFFSET } from "./WorldDimensions.js";

const MODEL_FOLDERS = {
  male: "/assets/people/male/Male%20Poses/OBJ",
  female: "/assets/people/female/Female%20Poses/OBJ",
};

// Different muted clothing colors.
// Shirt and pants are recolored to give a more natural,
// earthy appearance.
const CLOTHING_PALETTES = [
  { tunic: 0x947d59, trousers: 0x65533e },
  { tunic: 0x806748, trousers: 0x514331 },
  { tunic: 0x9e8b6b, trousers: 0x62533f },
  { tunic: 0x796e4f, trousers: 0x494435 },
  { tunic: 0x98715a, trousers: 0x59483a },
];

// --------------------------------------------------
// PEOPLE AND DIALOGUE
// --------------------------------------------------

// Positions are measured from the center of the world.
// All 20 characters are inside the playable triangle.
//
// Dialogue is original scene dialogue inspired by John 11,
// rather than direct quotations from Scripture.

const PEOPLE = [
  {
    gender: "female",
    pose: "Female_Standing",
    name: "Martha",
    position: { x: -9.8, z: -9.4 },
    dialogue:
      "I asked Jesus to come, and now I have seen what only God could do.",
  },

  {
    gender: "female",
    pose: "Female_Standing_CoveringEyes",
    name: "Mary",
    position: { x: -8.0, z: -9.7 },
    dialogue:
      "I thought I had come to weep at a tomb. Instead, I have my brother back.",
  },

  {
    gender: "male",
    pose: "Male_Standing",
    name: "Lazarus",
    position: { x: -6.2, z: -9.4 },
    dialogue: "I heard His voice calling me out. I am alive because He called.",
  },

  {
    gender: "male",
    pose: "Male_LookingUp",
    name: "A Disciple",
    position: { x: -4.4, z: -9.7 },
    dialogue: "We watched the stone move, and then Lazarus walked out.",
  },

  {
    gender: "female",
    pose: "Female_Standing",
    name: "A Witness",
    position: { x: -2.6, z: -9.4 },
    dialogue:
      "I saw the burial cloths still wrapped around him. This was no ordinary healing.",
  },

  {
    gender: "female",
    pose: "Female_Standing",
    name: "A Mourner",
    position: { x: -9.0, z: -7.3 },
    dialogue: "We came to comfort Martha and Mary. None of us expected this.",
  },

  {
    gender: "male",
    pose: "Male_Standing_Hips",
    name: "A Neighbor",
    position: { x: -7.2, z: -7.0 },
    dialogue: "He had been in that tomb for days. I cannot deny what I saw.",
  },

  {
    gender: "female",
    pose: "Female_Standing",
    name: "A Woman",
    position: { x: -5.4, z: -7.3 },
    dialogue:
      "The whole crowd was crying, and now everyone is talking about what Jesus has done.",
  },

  {
    gender: "male",
    pose: "Male_Standing_Waving",
    name: "A Disciple",
    position: { x: -3.6, z: -7.0 },
    dialogue:
      "Jesus told us this would reveal the glory of God. Now I understand.",
  },

  {
    gender: "male",
    pose: "Male_Standing",
    name: "A Witness",
    position: { x: -1.8, z: -7.3 },
    dialogue: "Who can call a dead man out of a tomb?",
  },

  {
    gender: "female",
    pose: "Female_LookingUp",
    name: "A Woman",
    position: { x: 9.8, z: -9.4 },
    dialogue: "I watched Lazarus take his first steps out into the sunlight.",
  },

  {
    gender: "male",
    pose: "Male_Standing_CoveringEyes",
    name: "A Witness",
    position: { x: 8.0, z: -9.7 },
    dialogue:
      "Some people will not believe this, even after seeing it with their own eyes.",
  },

  {
    gender: "female",
    pose: "Female_Standing_Hips",
    name: "A Woman",
    position: { x: 6.2, z: -9.4 },
    dialogue:
      "I have never heard a crowd grow so quiet as when Jesus called his name.",
  },

  {
    gender: "male",
    pose: "Male_Standing",
    name: "A Disciple",
    position: { x: 4.4, z: -9.7 },
    dialogue:
      "He said He is the resurrection and the life. I will remember this day.",
  },

  {
    gender: "male",
    pose: "Male_Standing",
    name: "A Neighbor",
    position: { x: 2.6, z: -9.4 },
    dialogue: "Martha and Mary have their brother again. What joy!",
  },

  {
    gender: "female",
    pose: "Female_Standing",
    name: "A Witness",
    position: { x: 9.0, z: -7.3 },
    dialogue:
      "I have never seen anything like this. Surely God is at work among us.",
  },

  {
    gender: "male",
    pose: "Male_Standing_Hips",
    name: "A Man",
    position: { x: 7.2, z: -7.0 },
    dialogue: "I need to tell my family what happened here today.",
  },

  {
    gender: "male",
    pose: "Male_Standing",
    name: "A Mourner",
    position: { x: 5.4, z: -7.3 },
    dialogue: "I was preparing to mourn. Now I am praising God.",
  },

  {
    gender: "female",
    pose: "Female_LookingUp",
    name: "A Woman",
    position: { x: 3.6, z: -7.0 },
    dialogue:
      "I will never forget the moment Lazarus appeared at the entrance.",
  },

  {
    gender: "male",
    pose: "Male_Standing",
    name: "A Witness",
    position: { x: 1.8, z: -7.3 },
    dialogue:
      "I came to see the tomb. I am leaving with questions about who Jesus truly is.",
  },
];

// Cache loaded models so repeated characters share their geometry.
const modelCache = new Map();

// --------------------------------------------------
// LOAD CHARACTER MODELS
// --------------------------------------------------

async function loadCharacterModel(gender, pose) {
  const cacheKey = `${gender}/${pose}`;

  if (!modelCache.has(cacheKey)) {
    const loadPromise = (async () => {
      // Build a direct URL to the simplified asset folder.
      const folder = MODEL_FOLDERS[gender];

      const materialUrl = `${folder}/${pose}.mtl`;
      const modelUrl = `${folder}/${pose}.obj`;

      console.log("Loading character:", modelUrl);

      // Load the character's materials.
      const materials = await new MTLLoader().loadAsync(materialUrl);

      materials.preload();

      // Load the actual OBJ model.
      const model = await new OBJLoader()
        .setMaterials(materials)
        .loadAsync(modelUrl);

      // Make sure the model actually contains geometry.
      let meshCount = 0;

      model.traverse((child) => {
        if (child.isMesh && child.geometry) {
          meshCount++;
        }
      });

      if (meshCount === 0) {
        throw new Error(`Character contains no meshes: ${modelUrl}`);
      }

      console.log("Character model successfully loaded:", {
        pose,
        meshCount,
      });

      return model;
    })();

    modelCache.set(cacheKey, loadPromise);

    // Allow a failed model to be retried.
    loadPromise.catch(() => {
      modelCache.delete(cacheKey);
    });
  }

  return modelCache.get(cacheKey);
}

// --------------------------------------------------
// CREATE A CHARACTER INSTANCE
// --------------------------------------------------

function createCharacter(template, person, palette) {
  const character = template.clone(true);

  character.traverse((child) => {
    if (!child.isMesh) return;

    // Identify the original material section.
    const createMatteMaterial = (source) => {
      const materialName = (source.name || "").toLowerCase();

      let color = 0xc69b75;

      if (materialName === "shirt") {
        color = palette.tunic;
      }

      if (materialName === "pants") {
        color = palette.trousers;
      }

      if (materialName === "shoes") {
        color = 0x493b2d;
      }

      // Basic materials are not dependent on scene lighting.
      // This makes sure the low-poly characters remain visible.
      const material = new THREE.MeshBasicMaterial({
        color,
        side: THREE.DoubleSide,
        fog: true,
      });

      material.name = source.name;

      return material;
    };

    // Apply the new materials to every part of the model.
    child.material = Array.isArray(child.material)
      ? child.material.map(createMatteMaterial)
      : createMatteMaterial(child.material);

    child.visible = true;

    // Temporarily disable frustum culling while testing.
    child.frustumCulled = false;

    child.castShadow = false;
    child.receiveShadow = false;
  });

  // Character height should be approximately 1.7 units.
  character.scale.setScalar(0.60);

  // Align the bottom of the character with the ground.
  character.updateMatrixWorld(true);

  const bounds = new THREE.Box3().setFromObject(character);

  character.position.y -= bounds.min.y;

  let meshCount = 0;

  character.traverse((child) => {
    if (child.isMesh) {
      meshCount++;
    }
  });

  console.log(`Character created: ${person.name}`, {
    meshes: meshCount,
    height: new THREE.Box3()
      .setFromObject(character)
      .getSize(new THREE.Vector3()).y,
  });

  return character;
}

// --------------------------------------------------
// LOAD ALL PEOPLE AND CREATE DIALOGUE SYSTEM
// --------------------------------------------------

export async function loadDialoguePeople() {
  const peopleGroup = new THREE.Group();

  peopleGroup.name = "Biblical Scene Characters";

  // Location of the cave entrance.
  const caveZ = CLIFF_BASE_Z - CLIFF_WALL_OFFSET;

  // Prepare the shared dialogue interface.
  const message = document.createElement("div");

  message.className = "interaction-message";
  message.setAttribute("role", "status");
  message.setAttribute("aria-live", "polite");
  message.setAttribute("aria-hidden", "true");

  const heading = document.createElement("strong");
  const description = document.createElement("span");

  message.append(heading, description);

  document.body.appendChild(message);

  // Load each unique model only once.
  const loadedPeople = await Promise.all(
    PEOPLE.map(async (person, index) => {
      const template = await loadCharacterModel(person.gender, person.pose);

      const palette = CLOTHING_PALETTES[index % CLOTHING_PALETTES.length];

      const character = createCharacter(template, person, palette);

      const personGroup = new THREE.Group();

      personGroup.name = person.name;

      personGroup.position.set(person.position.x, 0, person.position.z);

      // Characters face toward the cave.
      // Assumes the model's front faces local positive Z.
      personGroup.rotation.y = Math.atan2(
        -person.position.x,
        caveZ - person.position.z,
      );

      personGroup.add(character);

      peopleGroup.add(personGroup);

      return {
        group: personGroup,
        name: person.name,
        dialogue: person.dialogue,
      };
    }),
  );

  console.log("Biblical scene people loaded:", loadedPeople.length);

  // --------------------------------------------------
  // PROXIMITY DIALOGUE
  // --------------------------------------------------

  const activationRadius = 1.9;

  let activePerson = null;

  function update(camera) {
    let closestPerson = null;

    let closestDistance = activationRadius;

    // Find the nearest person to the player.
    loadedPeople.forEach((person) => {
      const horizontalDistance = Math.hypot(
        camera.position.x - person.group.position.x,
        camera.position.z - person.group.position.z,
      );

      // The player's camera is 1.7 units above their feet.
      const playerFeetY = camera.position.y - 1.7;

      const verticalDistance = Math.abs(playerFeetY - person.group.position.y);

      if (horizontalDistance <= closestDistance && verticalDistance <= 2) {
        closestDistance = horizontalDistance;
        closestPerson = person;
      }
    });

    // Only update the interface when the active person changes.
    if (closestPerson !== activePerson) {
      activePerson = closestPerson;

      if (activePerson) {
        heading.textContent = activePerson.name;
        description.textContent = activePerson.dialogue;

        message.classList.add("visible");
        message.setAttribute("aria-hidden", "false");
      } else {
        message.classList.remove("visible");
        message.setAttribute("aria-hidden", "true");
      }
    }
  }

  return {
    group: peopleGroup,
    update,
  };
}
