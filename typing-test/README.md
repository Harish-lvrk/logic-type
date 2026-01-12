# ⚡ Typing Speed Test

A professional, feature-rich typing speed test application built with vanilla HTML, CSS, and JavaScript.

## 🎯 Features

### Core Functionality
- **Real-time WPM (Words Per Minute) Calculation** - Track your typing speed as you type
- **Accuracy Tracking** - Monitor your typing accuracy percentage
- **Error Counter** - See how many mistakes you make
- **60-Second Timer** - Standard 1-minute typing test
- **Random Text Selection** - Different text samples for variety

### User Experience
- **Character-by-Character Feedback** - Visual color coding for correct/incorrect characters
- **Current Character Highlighting** - Know exactly where you are
- **Performance Ratings** - Get rated from Novice to Expert based on your performance
- **Results Modal** - Detailed breakdown of your performance at the end
- **Responsive Design** - Works perfectly on desktop, tablet, and mobile

### Visual Design
- **Modern Dark Theme** - Easy on the eyes with premium aesthetics
- **Gradient Effects** - Beautiful color gradients throughout
- **Smooth Animations** - Professional fade-in and transition effects
- **Glassmorphism Elements** - Frosted glass effects for modern look
- **Hover Interactions** - Engaging micro-animations on buttons and cards

## 📁 Project Structure

```
typing-test/
├── index.html      # Main HTML structure
├── style.css       # Complete styling with animations
├── script.js       # All JavaScript logic
└── README.md       # This file
```

## 🚀 How to Use

1. **Open the Application**
   - Open `index.html` in any modern web browser
   - Or use a local server (e.g., Live Server in VS Code)

2. **Start the Test**
   - Click the "Start Test" button
   - The timer will begin counting down from 60 seconds
   - Start typing the displayed text

3. **During the Test**
   - Green characters = correctly typed
   - Red characters = incorrectly typed
   - Highlighted character = current position
   - Watch your live WPM, accuracy, and error count

4. **View Results**
   - Test ends automatically after 60 seconds or when you finish typing
   - Results modal shows your final statistics
   - Get a performance rating based on your WPM and accuracy

5. **Try Again**
   - Click "Try Again" in the results modal or "Reset" button
   - Get a new random text to practice with

## 🎓 JavaScript Concepts Demonstrated

### Event Handling
- `addEventListener()` for user interactions
- Input event handling for real-time tracking
- Click events for buttons

### DOM Manipulation
- Dynamic element creation (`createElement`)
- Class manipulation (`classList.add/remove`)
- Inner HTML updates
- Element selection (`getElementById`, `querySelector`)

### Timing Functions
- `setInterval()` for countdown timer
- `clearInterval()` to stop timer
- `new Date().getTime()` for time calculations

### Arrays & Data Structures
- Array of sample texts
- Random selection with `Math.random()`
- String manipulation and character comparison

### Functions
- Modular function design
- Event handler functions
- Calculation functions (WPM, accuracy)
- Display functions

### Conditional Logic
- Performance rating calculation
- Character validation
- Test state management

### Variables & State
- Global state management
- Statistics tracking
- Boolean flags for test status

## 📊 Performance Ratings

| Rating | WPM Required | Accuracy Required | Symbol |
|--------|--------------|-------------------|--------|
| Expert | 60+ | 95%+ | 🏆 |
| Advanced | 45+ | 90%+ | ⭐ |
| Intermediate | 30+ | 85%+ | 👍 |
| Beginner | 15+ | 75%+ | 📈 |
| Novice | Any | Any | 💪 |

## 🎨 Color Scheme

The application uses a modern color palette:
- **Primary**: Indigo gradient (#6366f1 → #4f46e5)
- **Success**: Green (#10b981)
- **Error**: Red (#ef4444)
- **Background**: Dark slate (#0f172a → #1e293b)
- **Text**: Light slate (#f1f5f9)

## 🔧 Customization

### Change Test Duration
In `script.js`, modify:
```javascript
let timeLeft = 60; // Change to desired seconds
```

### Add More Sample Texts
In `script.js`, add to the `sampleTexts` array:
```javascript
const sampleTexts = [
  "Your new text here...",
  // ... more texts
];
```

### Modify Performance Ratings
Adjust the thresholds in the `getPerformanceRating()` function.

## 🌟 Key Features Explained

### WPM Calculation
- Uses the standard formula: (Correct Characters / 5) / Time in Minutes
- Updates in real-time as you type
- Based on correct characters only

### Accuracy Calculation
- Formula: ((Total Typed - Errors) / Total Typed) × 100
- Displayed as a percentage
- Factors into performance rating

### Character Validation
- Compares each character as you type
- Provides immediate visual feedback
- Tracks current position with highlighting

## 📱 Responsive Breakpoints

- **Desktop**: Full layout with 4-column stats grid
- **Tablet** (≤768px): 2-column stats grid, stacked buttons
- **Mobile** (≤480px): Optimized spacing and font sizes

## 🎯 Learning Objectives

This project teaches:
1. Real-time data processing and calculations
2. Complex DOM manipulation
3. Event-driven programming
4. State management in vanilla JavaScript
5. Timer and interval management
6. User feedback and UX considerations
7. Modular code organization
8. CSS animations and transitions
9. Responsive design principles
10. Modal implementation

## 🚀 Future Enhancements

Potential improvements:
- [ ] Multiple difficulty levels
- [ ] Different test durations (30s, 60s, 120s)
- [ ] Save high scores to localStorage
- [ ] Leaderboard system
- [ ] Sound effects
- [ ] Typing statistics graphs
- [ ] Custom text input
- [ ] Dark/Light theme toggle
- [ ] Keyboard shortcuts

## 🐛 Known Issues

None currently. If you find any bugs, please note them.

## 📄 License

This project is open source and available for educational purposes.

## 👨‍💻 Author

Created as part of JavaScript learning projects.

---

**Happy Typing! 🎉**
