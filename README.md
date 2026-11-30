# First-Person 3D Environment – Three.js & Performance Optimization

A browser-based first-person 3D environment built with Three.js, JavaScript, and Vite. This project started as a way for me to learn more about 3D development and real-time rendering, but it eventually turned into a much bigger learning experience involving Blender, 3D modeling, asset optimization, GPU performance, and scene management.

My main goal wasn't necessarily to build a finished game, but to understand what actually happens behind the scenes when a 3D environment is rendered, why certain things affect performance, and how to make a detailed environment run more efficiently.

I've reached a point where I feel I've learned a lot from this project, and I'm moving on to explore dedicated game engines and more traditional game development workflows.

## 🎮 About the Project

Most of my development experience has been focused on web development, so I wanted to challenge myself with something completely different.

I started with a basic first-person environment using Three.js and gradually built it into a larger outdoor scene with a forest, realistic ground materials, trees, grass, rocks, a cave entrance, lighting, fog, and interactive characters.

As the project became more detailed, performance started becoming one of the biggest challenges. I began experimenting with different ways to optimize 3D models, reduce geometry, reuse assets, and organize the environment so that the entire world didn't have to be rendered at once.

A lot of the learning came from testing things, measuring FPS, comparing different models, and figuring out why certain changes made performance better or worse.

## ✨ Features

- First-person camera with mouse look and WASD movement.
- Mobile touchscreen controls with a virtual joystick and touch-based camera movement.
- Jumping, gravity, and basic physics.
- Collision detection with world boundaries and individual rock models.
- Large outdoor environment with a triangular playable clearing.
- Forest environment with fir trees, pine trees, and detailed grass.
- Realistic ground and cliff textures using diffuse, normal, and roughness maps.
- Custom cave entrance constructed from individual boulder models.
- Environmental lighting, HDR environment maps, and custom fog effects.
- Approximately 20 stationary characters with individual proximity-based dialogue.
- Ambient forest audio.
- Responsive desktop and mobile layouts.

## ⚡ Performance Optimization & Experimentation

This ended up being one of the most valuable parts of the entire project.

As I continued adding more detailed models and vegetation, performance started dropping considerably. Instead of simply removing objects, I wanted to understand what was causing the performance problems and experiment with different optimization techniques.

Some of the main things I worked on included:

### 1. Blender & 3D Model Optimization

I started learning Blender to better understand how 3D models are constructed and how their geometry affects rendering performance.

Some of the things I experimented with included:

- Using Blender's Decimate modifier to drastically reduce polygon counts while trying to preserve the overall appearance of models.
- Comparing different levels of geometry reduction to find a balance between visual quality and performance.
- Creating different versions of the same tree models for different viewing distances.
- Exporting optimized models into glTF and GLB formats.
- Using gltfpack from the Meshoptimizer project to optimize and compress models.
- Learning how model scale, geometry, materials, and internal mesh transformations affect how assets appear in a scene.

One of my biggest experiments involved optimizing the fir and pine tree models. Some of the original models were extremely large, so I tested different reduction percentages.

I found that approximately 5% of the original geometry worked well for nearby trees, while 2% was acceptable for distant trees. I also tested 1%, but the visual quality loss was too noticeable.

### 2. Instanced Rendering & Geometry Merging

I learned that creating thousands of individual objects can create significant rendering overhead, even when those objects are relatively simple.

To address this, I experimented with:

- Three.js `InstancedMesh` to render many copies of the same geometry efficiently.
- Grouping tree meshes by shared geometry and materials.
- Merging multiple grass models into reusable grass cluster geometries using `BufferGeometryUtils`.
- Reusing materials and textures between different versions of models.
- Reducing unnecessary draw calls by combining repeated objects.

For grass, I created eight reusable cluster variations, each containing four individual grass models.

Instead of rendering every individual blade as a separate object, I assembled the clusters and used instancing to distribute them throughout the environment.

This helped me understand the difference between reducing polygon counts and reducing the number of individual rendering operations.

### 3. Spatial Chunking & Frustum Culling

Another major area of experimentation was learning how to manage larger environments without loading everything into the scene simultaneously.

I developed a custom `WorldChunkManager` that handles the loading and unloading of grass and tree sections.

Some of the techniques I explored:

- Dividing the environment into smaller spatial chunks.
- Grouping objects based on their world coordinates.
- Calculating bounding boxes and bounding spheres for individual chunks.
- Using camera frustum calculations to determine which sections are visible.
- Loading nearby chunks and unloading distant sections outside the viewing area.
- Limiting the number of chunks loaded during each update to prevent sudden performance spikes.

I also experimented with different loading distances, unloading distances, update intervals, and maximum simultaneous chunk loads.

This was particularly useful for understanding how larger open environments can be organized without keeping every object active all the time.

### 4. Level of Detail (LOD)

I experimented with using different model resolutions depending on how far away an object was from the player.

For example, nearby trees use more detailed models, while distant trees use heavily simplified versions.

This helped me understand:

- Why rendering distant objects with their original geometry is often unnecessary.
- How different LOD levels affect visual quality.
- How model complexity changes GPU workload.
- How different LOD models can share materials and textures.
- Why finding the right transition between detail levels matters.

### 5. Textures, Materials & Lighting

I also spent time learning how realistic 3D materials work.

Rather than relying on basic colors, I experimented with physically based rendering materials and multiple texture maps.

Some of the things I worked with included:

- Diffuse maps for surface color.
- Normal maps for additional surface detail without adding geometry.
- Roughness maps for controlling surface appearance.
- HDR environment maps for environmental lighting and reflections.
- Texture repetition and UV coordinates.
- Material sharing and texture reuse.
- Different material settings and how they influence rendering.

I also experimented with custom shader modifications to create a fog effect that gradually reveals the sky when looking upward.

### 6. Measuring & Understanding Performance

One of the biggest lessons from this project was learning that visual complexity and performance are not always directly related to polygon count.

I spent a lot of time comparing different configurations and monitoring Three.js rendering statistics.

Some of the metrics I worked with included:

- Frames per second (FPS).
- Draw calls.
- Total rendered triangles.
- Geometry memory.
- Texture memory.
- Number of loaded objects and active world chunks.

During one of my early performance tests, the environment was running around 14–23 FPS with approximately 22 million triangles.

As I continued optimizing the vegetation, I reduced the grass distribution from approximately 4,998 clusters and 19,992 individual plants to 2,458 clusters and 9,832 plants.

The prepared grass geometry went from approximately 11.27 million potential triangles to 5.45 million.

In later testing, I was seeing approximately 25–27 FPS.

These were local development measurements rather than formal benchmarks, and performance varied depending on the camera position, active chunks, and hardware.

The important part was learning how to identify performance bottlenecks, experiment with different solutions, and measure whether those changes actually helped.

## 🧰 Technology & Tools

**Development**

- Three.js
- JavaScript (ES Modules)
- Vite
- HTML5
- CSS3

**3D Modeling & Optimization**

- Blender
- glTF / GLB
- OBJ / MTL
- Meshoptimizer
- gltfpack
- Meshopt compression and decoding
- Blender Decimate modifier

**Rendering & Performance**

- Three.js InstancedMesh
- BufferGeometryUtils
- GLTFLoader
- OBJLoader / MTLLoader
- Frustum culling
- Spatial partitioning and chunk loading
- Level of Detail (LOD)
- PBR materials and texture maps
- Custom shader modifications

## 📚 What I Learned

This project gave me the opportunity to move outside my usual web development work and learn a lot about how real-time 3D applications operate.

Some of the biggest things I'm taking away from it:

- How 3D models are constructed and how geometry affects rendering.
- How to use Blender to inspect, modify, and optimize existing models.
- How to balance visual quality against polygon counts and GPU performance.
- Why draw calls and material management matter.
- How instancing and geometry merging can make large scenes more efficient.
- How spatial chunking and frustum culling help manage larger environments.
- How LOD systems work and why different model resolutions are important.
- How textures, normal maps, roughness maps, and HDR lighting contribute to realism.
- How to use performance statistics to identify bottlenecks rather than guessing.
- How to build basic first-person controls, physics, and collision detection.
- How a real-time 3D rendering pipeline differs from traditional web development.

I also learned that building a detailed environment isn't just about adding higher-quality models and textures. Every additional object, material, texture, and polygon has a cost, and understanding those tradeoffs is a big part of creating an efficient 3D application.

## 🚀 What's Next

I'm putting this project on hold as I move on to learn dedicated game engines and explore more traditional game development workflows.

Three.js was a great starting point because it allowed me to understand the fundamentals of 3D rendering while still working in an environment that was familiar to me as a web developer.

My next goal is to take what I've learned about geometry, optimization, asset pipelines, and real-time rendering and apply it while learning how full game engines handle these systems.

This project has been a great learning experience, and I'm glad I took the time to understand not just how to make a 3D environment look good, but also what it takes to make it perform well.

Thanks for checking out my project!
