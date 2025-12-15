# Sudoku Web App Design Document

## Overview

Sudoku Web App - це сучасний веб-додаток, побудований на Vue 3 з TypeScript, що надає повноцінний досвід гри в Sudoku з 3D декоративними елементами. Архітектура додатку базується на принципах чистого коду з чітким розділенням відповідальностей між логікою гри, управлінням станом та презентаційним шаром.

Додаток використовує адаптивний дизайн для оптимальної роботи на всіх пристроях, від мобільних телефонів до настільних комп'ютерів, з підтримкою темної та світлої тем.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                       │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐ │
│  │   Vue Components │  │  Three.js Scene │  │  UI Controls │ │
│  └─────────────────┘  └─────────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────────┘
                                │
┌─────────────────────────────────────────────────────────────┐
│                     State Management                        │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐ │
│  │   Game Store    │  │  Tutorial Store │  │  Theme Store │ │
│  └─────────────────┘  └─────────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────────┘
                                │
┌─────────────────────────────────────────────────────────────┐
│                      Core Logic                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐ │
│  │ Sudoku Generator│  │  Sudoku Solver  │  │  Validator   │ │
│  └─────────────────┘  └─────────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────────┘
                                │
┌─────────────────────────────────────────────────────────────┐
│                    Persistence Layer                        │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐ │
│  │  localStorage   │  │  Session State  │  │  Preferences │ │
│  └─────────────────┘  └─────────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack

- **Frontend Framework**: Vue 3 with Composition API
- **Type System**: TypeScript for type safety
- **Build Tool**: Vite for fast development and optimized builds
- **Styling**: TailwindCSS for utility-first responsive design
- **3D Graphics**: Three.js for background visual effects
- **State Management**: Pinia for centralized state management
- **Persistence**: localStorage for client-side data storage
- **Testing**: Vitest for unit testing, @fast-check/vitest for property-based testing

## Components and Interfaces

### Core Components

#### SudokuBoard.vue
Головний компонент ігрового поля, що відображає 9×9 сітку клітинок.

**Props:**
- `grid: number[][]` - поточний стан сітки
- `givensMask: boolean[][]` - маска незмінних клітинок
- `activeCell: {row: number, col: number} | null` - активна клітинка
- `conflicts: Set<string>` - множина клітинок з конфліктами

**Events:**
- `cell-click(row: number, col: number)` - клік по клітинці
- `cell-input(row: number, col: number, value: number)` - ввід значення

#### SudokuCell.vue
Окрема клітинка ігрового поля з підтримкою різних станів.

**Props:**
- `value: number` - значення клітинки (0 для порожньої)
- `isGiven: boolean` - чи є клітинка незмінною
- `isActive: boolean` - чи є клітинка активною
- `isHighlighted: boolean` - чи підсвічена клітинка
- `hasConflict: boolean` - чи є конфлікт в клітинці

#### NumberPad.vue
Панель для вводу чисел та керування грою.

**Props:**
- `disabled: boolean` - чи відключена панель

**Events:**
- `number-select(value: number)` - вибір числа
- `erase-click()` - натискання кнопки стирання

#### TopBar.vue
Верхня панель з контролями гри та інформацією.

**Props:**
- `difficulty: 'easy' | 'medium' | 'hard'` - рівень складності
- `elapsedTime: number` - час гри в секундах
- `isComplete: boolean` - чи завершена гра

**Events:**
- `new-game(difficulty: string)` - нова гра
- `reset-game()` - скидання гри
- `check-solution()` - перевірка розв'язку
- `solve-game()` - автоматичне розв'язання

#### TutorialModal.vue
Модальне вікно для показу підказок та навчання.

**Props:**
- `isVisible: boolean` - чи видиме вікно
- `step: TutorialStep` - поточний крок навчання
- `totalSteps: number` - загальна кількість кроків

**Events:**
- `next-step()` - наступний крок
- `skip-current()` - пропустити поточний крок
- `skip-all()` - пропустити все навчання
- `close()` - закрити вікно

#### ThreeBackground.vue
Компонент для відображення 3D декоративного фону.

**Props:**
- `enabled: boolean` - чи увімкнений 3D фон
- `performance: 'high' | 'medium' | 'low'` - рівень деталізації

### Core Interfaces

```typescript
interface GameState {
  grid: number[][];
  givensMask: boolean[][];
  solution: number[][];
  difficulty: 'easy' | 'medium' | 'hard';
  startTime: number;
  elapsedTime: number;
  isComplete: boolean;
  activeCell: { row: number; col: number } | null;
}

interface TutorialStep {
  id: string;
  title: string;
  description: string;
  targetElement?: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  showNext: boolean;
  showSkip: boolean;
}

interface TutorialState {
  isActive: boolean;
  currentStep: number;
  completedSteps: Set<string>;
  version: string;
  hasSeenWelcome: boolean;
}

interface ThemeState {
  isDark: boolean;
  primaryColor: string;
  accentColor: string;
}

interface UserPreferences {
  theme: ThemeState;
  tutorial: TutorialState;
  gameSettings: {
    showTimer: boolean;
    enableSounds: boolean;
    autoSave: boolean;
    enable3D: boolean;
  };
}
```

## Data Models

### Grid Representation
Ігрове поле представлено як двовимірний масив чисел, де 0 означає порожню клітинку:

```typescript
type SudokuGrid = number[][]; // 9x9 array, 0 = empty, 1-9 = filled
type GivensMask = boolean[][]; // 9x9 array, true = given/immutable cell
```

### Difficulty Configuration
```typescript
interface DifficultyConfig {
  easy: { minGivens: 40; maxGivens: 45 };
  medium: { minGivens: 32; maxGivens: 36 };
  hard: { minGivens: 24; maxGivens: 28 };
}
```

### Tutorial Configuration
```typescript
interface TutorialConfig {
  version: string;
  steps: TutorialStep[];
  triggers: {
    onFirstVisit: boolean;
    onScroll: string[];
    onInteraction: string[];
  };
}
```

### 3D Scene Configuration
```typescript
interface ThreeConfig {
  scene: {
    background: string;
    fog: { color: string; near: number; far: number };
  };
  camera: {
    fov: number;
    position: { x: number; y: number; z: number };
  };
  objects: {
    cubes: { count: number; size: number; opacity: number };
    spheres: { count: number; radius: number; opacity: number };
  };
  animation: {
    rotationSpeed: number;
    parallaxSensitivity: number;
  };
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Layout and Responsive Design Properties

**Property 1: Desktop layout consistency**
*For any* desktop viewport width (≥1024px), the game grid should be positioned on the left and control panel on the right
**Validates: Requirements 1.1**

**Property 2: Mobile layout consistency**
*For any* mobile viewport width (<768px), the game grid should be positioned at the top and number input controls at the bottom
**Validates: Requirements 1.2**

**Property 3: Theme switching consistency**
*For any* theme toggle action, the color scheme should change immediately with all UI elements reflecting the new theme
**Validates: Requirements 1.3**

**Property 4: Interactive feedback consistency**
*For any* UI element interaction (hover/press), appropriate Tailwind transition classes should be applied and visible
**Validates: Requirements 1.4**

**Property 5: Responsive adaptation**
*For any* viewport size change, the layout should adapt without breaking functionality or causing UI elements to overlap
**Validates: Requirements 1.5**

### Puzzle Generation Properties

**Property 6: Easy difficulty given count**
*For any* easy difficulty puzzle generation, the resulting puzzle should contain between 40-45 given numbers
**Validates: Requirements 2.1**

**Property 7: Medium difficulty given count**
*For any* medium difficulty puzzle generation, the resulting puzzle should contain between 32-36 given numbers
**Validates: Requirements 2.2**

**Property 8: Hard difficulty given count**
*For any* hard difficulty puzzle generation, the resulting puzzle should contain between 24-28 given numbers
**Validates: Requirements 2.3**

**Property 9: Puzzle validity**
*For any* generated puzzle, the solver should be able to find exactly one valid solution
**Validates: Requirements 2.4**

**Property 10: Game reset consistency**
*For any* new game start, the timer should reset to zero and the grid should be cleared of all user inputs
**Validates: Requirements 2.5**

### Game Interaction Properties

**Property 11: Cell selection highlighting**
*For any* user cell click, the selected cell and all related cells (same row, column, and 3×3 block) should be highlighted
**Validates: Requirements 3.1**

**Property 12: Number input placement**
*For any* valid number input (1-9) on an active user cell, the number should be placed in that cell
**Validates: Requirements 3.2**

**Property 13: Conflict detection highlighting**
*For any* number placement that creates a Sudoku rule violation, all conflicting cells should be highlighted in real-time
**Validates: Requirements 3.3**

**Property 14: Given cell protection**
*For any* attempt to modify a given cell, the cell value should remain unchanged and no input should be accepted
**Validates: Requirements 3.4**

**Property 15: Cell clearing consistency**
*For any* erase action (backspace/delete/erase button) on an active user cell, the cell should become empty (value 0)
**Validates: Requirements 3.5**

### Game Control Properties

**Property 16: Grid validation accuracy**
*For any* grid state when check button is clicked, all actual conflicts should be highlighted and no false positives should occur
**Validates: Requirements 4.1**

**Property 17: Reset functionality**
*For any* reset action, the grid should return to its initial state with only given cells filled and all user inputs cleared
**Validates: Requirements 4.2**

**Property 18: Auto-solve correctness**
*For any* valid puzzle when solve button is clicked, the grid should be filled with the correct and complete solution
**Validates: Requirements 4.3**

**Property 19: Victory detection**
*For any* correctly completed puzzle, a victory message should be displayed and the timer should stop
**Validates: Requirements 4.4**

**Property 20: Timer update consistency**
*For any* running game timer, the elapsed time display should update every second with accurate time progression
**Validates: Requirements 4.5**

### State Persistence Properties

**Property 21: Auto-save on moves**
*For any* game move (number input, erase, etc.), the complete game state should be immediately saved to localStorage
**Validates: Requirements 5.1**

**Property 22: Continue game availability**
*For any* application reload when saved state exists, a continue game option should be presented to the user
**Validates: Requirements 5.2**

**Property 23: New game state clearing**
*For any* new game start, the previous saved state should be cleared and replaced with the new game state
**Validates: Requirements 5.3**

**Property 24: Complete state serialization**
*For any* game state save, all required components (grid, givens mask, solution, difficulty, elapsed time) should be persisted
**Validates: Requirements 5.4**

**Property 25: State restoration round-trip**
*For any* saved game state, loading should restore all game elements to their exact previous state
**Validates: Requirements 5.5**

### 3D Background Properties

**Property 26: Mouse parallax response**
*For any* mouse movement when 3D background is active, the 3D elements should respond with proportional parallax effects
**Validates: Requirements 6.2**

**Property 27: UI interaction preservation**
*For any* UI element when 3D background is active, the element should remain fully interactive and readable
**Validates: Requirements 6.4**

### Input Control Properties

**Property 28: Keyboard number input**
*For any* number key press (1-9) when a user cell is active, the corresponding number should be input into that cell
**Validates: Requirements 8.1**

**Property 29: Keyboard cell clearing**
*For any* delete/backspace key press when a user cell is active, the cell content should be cleared
**Validates: Requirements 8.2**

**Property 30: Number pad input**
*For any* number pad button click when a user cell is active, the selected number should be input into that cell
**Validates: Requirements 8.3**

**Property 31: Erase button functionality**
*For any* erase button click when a user cell is active, the cell content should be cleared
**Validates: Requirements 8.4**

**Property 32: Keyboard navigation**
*For any* arrow key press, the cell selection should move in the corresponding direction within grid boundaries
**Validates: Requirements 8.5**

### Tutorial System Properties

**Property 33: Contextual tutorial display**
*For any* scroll or interaction with a functional area, the appropriate tutorial popup should be displayed if not previously seen
**Validates: Requirements 9.2**

**Property 34: Tutorial control consistency**
*For any* displayed tutorial popup, "Next", "Skip Current", and "Skip All" controls should be present and functional
**Validates: Requirements 9.3**

**Property 35: Tutorial progression**
*For any* "Next" button click in tutorial, the system should advance to the next step and highlight the corresponding UI element
**Validates: Requirements 9.4**

**Property 36: Tutorial completion persistence**
*For any* tutorial completion or skip action, the completion state should be saved to localStorage
**Validates: Requirements 9.5**

**Property 37: Version-aware tutorials**
*For any* application version change, only tutorials for new or changed features should be displayed
**Validates: Requirements 10.2**

**Property 38: Tutorial reset functionality**
*For any* tutorial restart action, the tutorial state should be reset and begin from the first step
**Validates: Requirements 10.3**

**Property 39: Non-blocking tutorial popups**
*For any* tutorial popup display, critical UI elements should remain accessible and game functionality should not be blocked
**Validates: Requirements 10.4**

**Property 40: Tutorial version tracking**
*For any* feature version update, the tutorial manager should track versions and show appropriate tutorials
**Validates: Requirements 10.5**

## Error Handling

### Input Validation
- Invalid number inputs (outside 1-9 range) are rejected silently
- Attempts to modify given cells are prevented with visual feedback
- Grid boundary violations in navigation are handled gracefully

### State Management Errors
- localStorage failures fall back to session-only state
- Corrupted save data triggers fresh game initialization
- Missing or invalid configuration defaults to safe values

### 3D Rendering Errors
- WebGL initialization failures disable 3D background gracefully
- Performance issues trigger automatic quality reduction
- Mobile devices receive optimized or disabled 3D rendering

### Network and Resource Errors
- Missing assets are handled with fallback alternatives
- Slow loading is managed with progressive enhancement
- Offline functionality is maintained through service worker caching

## Testing Strategy

### Unit Testing Approach
Unit tests will verify specific examples and edge cases for individual components and functions:

- **Component Testing**: Each Vue component will have unit tests for props, events, and rendering
- **Core Logic Testing**: Sudoku algorithms (generator, solver, validator) will have comprehensive unit tests
- **State Management Testing**: Store actions and mutations will be tested with specific scenarios
- **Utility Function Testing**: Helper functions will be tested with edge cases and boundary conditions

### Property-Based Testing Approach
Property-based tests will verify universal properties across all valid inputs using @fast-check/vitest:

- **Configuration**: Each property test will run a minimum of 100 iterations to ensure thorough coverage
- **Generators**: Smart generators will be created to produce valid Sudoku grids, user inputs, and UI states
- **Property Tagging**: Each property-based test will be tagged with comments referencing the specific correctness property from this design document
- **Coverage**: Properties will test invariants, round-trip behaviors, and system-wide consistency rules

### Testing Framework Configuration
- **Unit Testing**: Vitest for fast unit test execution
- **Property Testing**: @fast-check/vitest for property-based testing integration
- **Component Testing**: @vue/test-utils for Vue component testing
- **E2E Testing**: Playwright for end-to-end user journey testing

### Test Organization
- Tests will be co-located with source files using `.test.ts` suffix
- Property tests will be clearly marked with `**Feature: sudoku-web-app, Property X: [property description]**` comments
- Test utilities and generators will be shared across test files
- Mock strategies will be minimal to test real functionality where possible

## File Structure and Organization

```
sudoku-web-app/
├── public/
│   ├── favicon.ico
│   └── index.html
├── src/
│   ├── components/
│   │   ├── SudokuBoard.vue
│   │   ├── SudokuCell.vue
│   │   ├── NumberPad.vue
│   │   ├── TopBar.vue
│   │   ├── TutorialModal.vue
│   │   ├── ThreeBackground.vue
│   │   └── ThemeToggle.vue
│   ├── core/
│   │   ├── sudoku-generator.ts
│   │   ├── sudoku-solver.ts
│   │   ├── sudoku-validator.ts
│   │   └── types.ts
│   ├── store/
│   │   ├── game-store.ts
│   │   ├── tutorial-store.ts
│   │   ├── theme-store.ts
│   │   └── index.ts
│   ├── three/
│   │   ├── scene-manager.ts
│   │   ├── objects/
│   │   │   ├── animated-cubes.ts
│   │   │   └── floating-spheres.ts
│   │   └── utils/
│   │       ├── performance-monitor.ts
│   │       └── mobile-detector.ts
│   ├── utils/
│   │   ├── localStorage.ts
│   │   ├── performance.ts
│   │   └── constants.ts
│   ├── styles/
│   │   ├── main.css
│   │   └── components.css
│   ├── App.vue
│   └── main.ts
├── tests/
│   ├── unit/
│   │   ├── components/
│   │   ├── core/
│   │   └── store/
│   ├── property/
│   │   ├── sudoku-properties.test.ts
│   │   ├── ui-properties.test.ts
│   │   └── state-properties.test.ts
│   └── e2e/
│       ├── game-flow.spec.ts
│       └── tutorial-flow.spec.ts
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
├── vitest.config.ts
└── README.md
```

## Deployment Configuration

### GitHub Pages Setup
The application will be configured for deployment to GitHub Pages with the following considerations:

**Vite Configuration for GitHub Pages:**
```typescript
// vite.config.ts
export default defineConfig({
  base: '/sudoku-web-app/', // Repository name
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'terser'
  }
});
```

**GitHub Actions Workflow:**
- Automated build and deployment on push to main branch
- TypeScript compilation verification
- Test suite execution before deployment
- Asset optimization and compression

### Performance Optimizations
- **Code Splitting**: Dynamic imports for Three.js components
- **Asset Optimization**: Image compression and lazy loading
- **Bundle Analysis**: Regular bundle size monitoring
- **Caching Strategy**: Service worker for offline functionality

### Browser Compatibility
- **Modern Browsers**: Full feature support including 3D background
- **Legacy Browsers**: Graceful degradation with 3D disabled
- **Mobile Optimization**: Touch-friendly interface and reduced 3D complexity
- **Accessibility**: WCAG 2.1 compliance with keyboard navigation and screen reader support

## Security Considerations

### Client-Side Security
- **Input Sanitization**: All user inputs are validated and sanitized
- **XSS Prevention**: Vue's built-in template escaping prevents XSS attacks
- **Content Security Policy**: Strict CSP headers for production deployment
- **Data Validation**: TypeScript interfaces ensure data integrity

### Privacy and Data Handling
- **Local Storage Only**: No external data transmission or tracking
- **No Personal Data**: Only game state and preferences are stored
- **Transparent Data Usage**: Clear documentation of what data is stored locally
- **User Control**: Easy way to clear all stored data

## Maintenance and Extensibility

### Code Quality Standards
- **TypeScript Strict Mode**: Full type safety enforcement
- **ESLint Configuration**: Consistent code style and error prevention
- **Prettier Integration**: Automated code formatting
- **Husky Git Hooks**: Pre-commit validation and testing

### Future Enhancement Considerations
- **Multiplayer Support**: Architecture allows for future WebSocket integration
- **Additional Puzzle Types**: Core logic can be extended for variants
- **Achievement System**: Tutorial system can be extended for achievements
- **Themes and Customization**: Theme system supports additional color schemes
- **Progressive Web App**: Service worker foundation for PWA features

### Monitoring and Analytics
- **Performance Monitoring**: Client-side performance tracking
- **Error Reporting**: Graceful error handling with user feedback
- **Usage Analytics**: Optional, privacy-respecting usage statistics
- **A/B Testing Framework**: Infrastructure for testing UI improvements