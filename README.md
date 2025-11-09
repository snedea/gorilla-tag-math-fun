# 🦍 Gorilla Tag Fun - Math Learning Game

An engaging web-based 3D math game that combines the exciting arm-swing locomotion mechanics of Gorilla Tag with educational math challenges. Players swing through colorful 3D environments, solving math problems to unlock new areas, gain power-ups, and progress through levels.

**Target Audience:** Ages 7-12 (Grades 1-6)

## ✨ Features

- **🎮 Unique Movement System**: Gorilla Tag-inspired arm-swing locomotion adapted for keyboard and touch controls
- **🧮 Educational Math Content**: Adaptive difficulty covering addition, subtraction, multiplication, and division
- **🎯 Progressive Difficulty**: Adapts to player performance in real-time
- **🏆 Achievement System**: Unlock achievements and track progress
- **📱 Mobile-First Design**: Optimized for both desktop and mobile devices
- **🎨 Colorful 3D Graphics**: Low-poly aesthetic powered by Three.js
- **⚡ Physics-Based Gameplay**: Realistic movement with Rapier.js physics engine
- **🎵 Spatial Audio**: 3D sound effects with Howler.js
- **💾 Progress Persistence**: Save your progress automatically
- **🌟 Power-ups & Collectibles**: Speed boosts, jump enhancements, and more

## 🚀 Quick Start

### Installation

```bash
# Clone the repository
git clone https://github.com/snedea/gorilla-tag-fun.git
cd gorilla-tag-fun

# Install dependencies
npm install

# Start development server
npm run dev
```

The game will open at `http://localhost:5173`

### Building for Production

```bash
# Create optimized production build
npm run build

# Preview production build locally
npm run preview
```

## 🎯 How to Play

### Desktop Controls
- **WASD / Arrow Keys**: Swing left/right arms to move
- **Space**: Jump
- **Mouse**: Look around
- **ESC**: Pause menu

### Mobile Controls
- **Swipe Left/Right**: Swing arms to move
- **Tap**: Jump
- **Drag**: Look around
- **Pause Button**: Open menu

### Gameplay
1. Swing through the 3D environment using arm-based movement
2. Collect question blocks to solve math problems
3. Correct answers grant speed boosts and unlock new areas
4. Wrong answers give a gentle slowdown - you can always retry!
5. Collect power-ups for temporary enhancements
6. Complete levels to progress and unlock harder challenges

## 🧪 Testing

```bash
# Run unit tests
npm test

# Run unit tests with coverage
npm run test:coverage

# Run E2E browser tests
npm run test:e2e

# Run all tests
npm test && npm run test:e2e
```

## 📁 Project Structure

```
gorilla-tag-fun/
├── src/
│   ├── core/           # Game engine core (Game, GameLoop, StateManager)
│   ├── engine/         # Entity-Component System
│   ├── systems/        # Physics, Render, Input, Audio, Particles
│   ├── components/     # Transform, Physics, Controller, Render, MathTracker
│   ├── entities/       # Player, Platform, QuestionBlock, Collectible
│   ├── math/           # Math problem generation and difficulty management
│   ├── levels/         # Level definitions and loader
│   ├── ui/             # Menu, HUD, Math overlay, Settings
│   ├── utils/          # Asset loading, storage management
│   ├── styles/         # CSS files
│   └── main.js         # Application entry point
├── public/             # Static assets (models, textures, sounds)
├── tests/              # Unit and E2E tests
├── docs/               # Documentation
└── .context-foundry/   # Build artifacts and reports
```

## 🛠️ Technologies

- **[Three.js](https://threejs.org/)** - 3D rendering engine
- **[Rapier.js](https://rapier.rs/)** - WASM-based physics engine
- **[Howler.js](https://howlerjs.com/)** - Cross-browser audio engine
- **[Tween.js](https://github.com/tweenjs/tween.js)** - Animation library
- **[Vite](https://vitejs.dev/)** - Build tool and dev server
- **[Vitest](https://vitest.dev/)** - Unit testing framework
- **[Playwright](https://playwright.dev/)** - E2E browser testing

## 🎓 Educational Value

The game is designed with learning principles in mind:

- **Adaptive Difficulty**: Problems adjust based on individual performance per topic
- **Positive Reinforcement**: Celebrations for correct answers, gentle feedback for mistakes
- **Progress Tracking**: Detailed statistics help identify strengths and areas for improvement
- **Achievement System**: Motivates continued practice and mastery
- **Integrated Learning**: Math is part of the gameplay, not interruptions
- **Multiple Topics**: Covers core arithmetic skills for elementary education

## 🔧 Configuration

### Difficulty Levels
Adjust initial difficulty in the settings menu:
- Grade 1-2: Basic addition/subtraction
- Grade 3-4: Intermediate multiplication
- Grade 5-6: Advanced division and mixed operations

### Performance Settings
- **Quality**: Low/Medium/High graphics quality
- **Performance Mode**: Battery-saving mode for mobile
- **Audio**: Separate controls for music and sound effects

## 📱 Browser Support

- **Desktop**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Mobile**: iOS Safari 14+, Chrome Android 90+
- **Requirements**: WebGL 2.0, WebAssembly, Web Audio API

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Workflow

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run tests (`npm test && npm run test:e2e`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by [Gorilla Tag](https://www.gorillatagvr.com/) by Another Axiom
- Built for educational purposes with a focus on making math fun
- Thanks to the Three.js, Rapier, and Howler communities

## 📞 Support

- 📧 Issues: [GitHub Issues](https://github.com/snedea/gorilla-tag-fun/issues)
- 📖 Documentation: [docs/](docs/)
- 💬 Discussions: [GitHub Discussions](https://github.com/snedea/gorilla-tag-fun/discussions)

---

🤖 Built autonomously by [Context Foundry](https://contextfoundry.dev)

**Made with ❤️ for young learners who deserve engaging educational games**
