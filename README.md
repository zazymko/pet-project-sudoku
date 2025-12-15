# Sudoku Web App

Modern adaptive Sudoku web application built with Vue 3, TypeScript, Vite, and TailwindCSS. Features 3D decorative background elements using Three.js and provides a complete gaming experience with different difficulty levels, progress saving, and modern UI/UX design.

## Features

- 🎮 **Complete Sudoku Game**: Three difficulty levels (Easy, Medium, Hard)
- 🎨 **Modern UI/UX**: Clean design with dark/light theme support
- 📱 **Responsive Design**: Optimized for desktop and mobile devices
- 🎯 **Interactive Tutorial**: Step-by-step onboarding for new users
- 💾 **Progress Saving**: Auto-save functionality with localStorage
- 🌟 **3D Background**: Animated Three.js decorative elements
- ⌨️ **Keyboard Support**: Full keyboard navigation and input
- 🔍 **Real-time Validation**: Conflict detection and highlighting

## Tech Stack

- **Frontend**: Vue 3 (Composition API) + TypeScript
- **Build Tool**: Vite
- **Styling**: TailwindCSS with dark mode support
- **3D Graphics**: Three.js
- **State Management**: Pinia
- **Testing**: Vitest + @fast-check/vitest for property-based testing
- **Deployment**: GitHub Pages ready

## Getting Started

### Prerequisites

- Node.js 18+ (recommended: 20+)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd sudoku-web-app
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run test` - Run tests in watch mode
- `npm run test:run` - Run tests once
- `npm run test:ui` - Run tests with UI

## Project Structure

```
src/
├── components/          # Vue components
│   ├── SudokuBoard.vue
│   ├── SudokuCell.vue
│   ├── NumberPad.vue
│   ├── TopBar.vue
│   ├── TutorialModal.vue
│   └── ThreeBackground.vue
├── core/               # Core game logic
│   ├── sudoku-generator.ts
│   ├── sudoku-solver.ts
│   ├── sudoku-validator.ts
│   └── types.ts
├── store/              # State management
│   ├── game-store.ts
│   ├── tutorial-store.ts
│   ├── theme-store.ts
│   └── index.ts
├── three/              # Three.js 3D components
│   ├── scene-manager.ts
│   └── objects/
├── utils/              # Utility functions
├── styles/             # Global styles
└── App.vue
```

## Game Features

### Difficulty Levels
- **Easy**: 40-45 given numbers
- **Medium**: 32-36 given numbers  
- **Hard**: 24-28 given numbers

### Controls
- **Mouse**: Click cells to select, click number pad to input
- **Keyboard**: 
  - Numbers 1-9: Input numbers
  - Backspace/Delete: Clear cell
  - Arrow keys: Navigate between cells

### Game Functions
- **New Game**: Generate new puzzle
- **Reset**: Return to initial state
- **Check**: Validate current solution
- **Solve**: Auto-complete puzzle

## Development

### Architecture

The application follows clean architecture principles:

- **Presentation Layer**: Vue components and UI
- **State Management**: Pinia stores for centralized state
- **Core Logic**: Pure functions for Sudoku algorithms
- **Persistence**: localStorage for client-side data

### Testing

The project uses comprehensive testing approach:

- **Unit Tests**: Component and function testing
- **Property-Based Tests**: Universal behavior validation
- **Integration Tests**: End-to-end user flows

Run tests:
```bash
npm run test
```

### Building for Production

```bash
npm run build
```

The build output will be in the `dist/` directory, ready for deployment to GitHub Pages or any static hosting service.

## Deployment

The application is configured for GitHub Pages deployment:

1. Push to main branch
2. GitHub Actions will automatically build and deploy
3. Access at: `https://yourusername.github.io/sudoku-web-app/`

## Browser Support

- **Modern Browsers**: Full feature support including 3D background
- **Legacy Browsers**: Graceful degradation with 3D disabled
- **Mobile**: Touch-optimized interface

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Vue.js team for the excellent framework
- Three.js community for 3D graphics capabilities
- TailwindCSS for utility-first styling
- Vite for lightning-fast development experience