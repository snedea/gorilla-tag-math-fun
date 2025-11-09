# Usage Guide

Complete guide for playing and using the Gorilla Tag Fun Math Game.

## Getting Started

### First Launch

1. **Start the game**:
   ```bash
   npm run dev
   ```

2. **Open in browser**: Navigate to http://localhost:5173

3. **Main Menu** will appear with options:
   - **Play** - Start a new game
   - **Continue** - Resume from last save (if available)
   - **Level Select** - Choose a specific level
   - **Settings** - Adjust difficulty, audio, controls
   - **Help** - View controls and instructions

## Game Controls

### Desktop Controls

| Action | Keyboard | Alternative |
|--------|----------|-------------|
| Swing Left Arm | `A` or `←` | Left arrow |
| Swing Right Arm | `D` or `→` | Right arrow |
| Move Forward | `W` or `↑` | Up arrow |
| Move Backward | `S` or `↓` | Down arrow |
| Jump | `Space` | - |
| Look Around | `Mouse Move` | - |
| Pause | `Escape` | `P` |
| Submit Answer | `Enter` | - |

### Mobile/Touch Controls

| Action | Gesture |
|--------|---------|
| Swing Left | Swipe left |
| Swing Right | Swipe right |
| Jump | Tap screen |
| Look Around | Drag finger |
| Answer Math Problem | Tap number pad |

### Advanced Movement

**Arm Swing Mechanics:**
- Alternating left-right swings generates forward momentum
- Hold direction keys while swinging to steer
- Build up speed with rhythm (like pumping a swing)
- Use momentum to reach higher platforms

**Jump Timing:**
- Jump at the peak of your swing for maximum height
- Jump while moving forward for long jumps
- Double-tap jump for quick hop

## Gameplay Tutorial

### Level 1: Tutorial

**Objective:** Learn basic movement and math mechanics

1. **Movement Section**:
   - Follow the glowing path
   - Practice arm swinging (A-D-A-D rhythm)
   - Practice jumping (Space)
   - Reach the first checkpoint

2. **Math Introduction**:
   - Approach the glowing question block
   - Solve the math problem (addition)
   - Correct answer = Speed boost!
   - Continue to next section

3. **Power-ups**:
   - Collect green orbs (speed boost)
   - Collect blue orbs (jump boost)
   - Collect purple stars (score multiplier)

4. **Complete Tutorial**:
   - Reach the finish platform
   - Unlock Level 1

### Level 2+: Math Mountain

**Objective:** Navigate platforms while solving progressively harder problems

**Gameplay Loop:**
1. Swing through the environment
2. Find question blocks
3. Solve math problems correctly
4. Unlock gates to new areas
5. Collect power-ups
6. Reach the summit

## Math Problem System

### Difficulty Levels

The game adapts to your performance:

| Grade Level | Topics | Example Problems |
|-------------|--------|------------------|
| 1-2 | Addition, Subtraction | 5 + 3 = ?, 12 - 7 = ? |
| 3-4 | Multiplication, Division | 6 × 4 = ?, 18 ÷ 3 = ? |
| 5-6 | Mixed Operations | 15 + 8 - 3 = ?, 24 ÷ 4 × 2 = ? |

### Adaptive Difficulty

**The game adjusts automatically:**
- **High Accuracy (85%+)**: Increases difficulty
- **Medium Accuracy (50-85%)**: Maintains difficulty
- **Low Accuracy (<50%)**: Decreases difficulty

**Per-Topic Tracking:**
- Each topic (addition, subtraction, etc.) tracks separately
- You might be Grade 4 in multiplication but Grade 3 in division
- Problems adjust based on your strongest/weakest areas

### Answering Math Problems

**Desktop:**
1. Question appears in overlay
2. Type answer using number keys
3. Press `Enter` to submit
4. See instant feedback

**Mobile:**
1. Question appears with number pad
2. Tap numbers to enter answer
3. Tap checkmark to submit
4. See instant feedback

**Feedback:**
- ✅ **Correct**: Green flash, speed boost, score increases
- ❌ **Incorrect**: Gentle slowdown, can retry immediately
- 🔥 **Streak**: Bonus points for consecutive correct answers

## Progression System

### Score Calculation

```
Base Points:
- Correct Answer: 10 points × difficulty multiplier
- Speed Bonus: Up to 5 points (faster = more points)
- Streak Bonus: 2 points per consecutive correct answer

Difficulty Multipliers:
- Grade 1-2: 1.0x
- Grade 3-4: 1.5x
- Grade 5-6: 2.0x
```

### Achievements

| Achievement | Requirement | Reward |
|-------------|------------|--------|
| First Steps | Complete tutorial | Trophy badge |
| Math Rookie | Solve 10 problems | +50 points |
| Math Master | Solve 100 problems | +500 points |
| Perfectionist | 10 streak | Speed boost unlock |
| Speed Demon | Answer in <3 seconds, 5 times | +100 points |
| Multi-Talented | Solve all 4 operation types | +200 points |
| Grade Skipper | Reach Grade 6 difficulty | +300 points |

### Unlockables

As you progress, you unlock:
- **New Levels**: More challenging environments
- **Character Skins**: Cosmetic customizations (future update)
- **Power-up Upgrades**: Longer duration, stronger effects
- **Bonus Challenges**: Time trials, accuracy challenges

## Settings & Customization

### Game Settings

**Difficulty:**
- Starting Grade Level (1-6)
- Auto-Adjust Difficulty (On/Off)
- Problem Time Limit (5-30 seconds)

**Audio:**
- Master Volume (0-100%)
- Music Volume (0-100%)
- Sound Effects Volume (0-100%)
- Mute All

**Graphics:**
- Quality: Low / Medium / High
- Performance Mode (battery saving for mobile)
- Shadow Quality
- Particle Effects

**Controls:**
- Control Sensitivity (0.5x - 2.0x)
- Invert Y-Axis (On/Off)
- Touch Controls Size (Mobile)
- Vibration Feedback (Mobile, On/Off)

### Save System

**Automatic Saving:**
- Progress saves automatically after each level
- Settings save on change
- Achievement progress saves immediately

**Save Data Includes:**
- Current level
- Difficulty level per topic
- Total problems solved
- Best scores per level
- Achievements unlocked
- Settings preferences

**Manual Save Management:**
```javascript
// Access via browser console
// Export save data
console.log(localStorage.getItem('gorilla-tag-fun-save'))

// Clear save data (start fresh)
localStorage.removeItem('gorilla-tag-fun-save')
```

## Tips & Strategies

### Movement Mastery

1. **Rhythm is Key**: Establish A-D-A-D rhythm for smooth movement
2. **Use Momentum**: Build up speed before big jumps
3. **Look Ahead**: Plan your route before jumping
4. **Wall Bouncing**: Hit walls at angles to redirect momentum

### Math Strategy

1. **Speed vs Accuracy**: Faster answers = more points, but accuracy matters more
2. **Mental Math Tricks**:
   - Addition: Round to nearest 10, then adjust
   - Multiplication: Break into easier parts (6×8 = 6×4 + 6×4)
   - Division: Think about multiplication tables
3. **Practice Weak Topics**: Game identifies areas to improve
4. **Use Hints**: Take the full time limit if needed

### Power-up Management

1. **Save Speed Boosts**: Use for difficult platforming sections
2. **Stack Multipliers**: Solve multiple problems during multiplier
3. **Plan Routes**: Collect power-ups before challenging sections

## Troubleshooting Gameplay

### Common Issues

**Problem: Controls feel floaty**
- Solution: Increase control sensitivity in settings
- Solution: Practice rhythm timing in tutorial

**Problem: Math problems too hard/easy**
- Solution: Manually adjust starting grade in settings
- Solution: Auto-adjust will correct after 5-10 problems

**Problem: Can't reach platform**
- Solution: Build more momentum before jumping
- Solution: Use jump boost power-up
- Solution: Try alternate route

**Problem: Screen too zoomed in/out**
- Solution: This is auto-adjusted based on player speed
- Solution: Try performance mode for different camera

### Performance Tips

**Low FPS:**
1. Enable Performance Mode in settings
2. Lower graphics quality
3. Disable particle effects
4. Close other browser tabs
5. Use production build instead of dev server

**Controls Not Responding:**
1. Click on game canvas to focus
2. Check browser console for errors
3. Reload page
4. Clear browser cache

## Parental Controls & Privacy

### Kid-Friendly Features

- **No Ads**: Completely ad-free experience
- **No Tracking**: No analytics or data collection
- **No Online Multiplayer**: Single-player only (safe for kids)
- **No Chat**: No communication features
- **Offline Capable**: Works without internet after initial load

### Progress Monitoring

Parents can view learning progress:
1. Open browser console (`F12`)
2. Type: `localStorage.getItem('gorilla-tag-fun-progress')`
3. View detailed statistics on problems solved by topic

### Educational Value

**Common Core Math Standards Alignment:**
- Operations and Algebraic Thinking (Grades 1-5)
- Number and Operations in Base Ten (Grades 1-5)
- Mathematical Fluency (All grades)

**Skills Developed:**
- Mental math calculation
- Problem-solving speed
- Working memory
- Hand-eye coordination
- Spatial reasoning

## Advanced Features

### Speedrunning

Track your best times per level:
- Timer starts on level enter
- Pauses don't count
- Leaderboard (local only)
- Replay system (future update)

### Challenge Modes (Future Updates)

- **Time Trial**: Complete level as fast as possible
- **Perfect Run**: No wrong answers allowed
- **Minimal Swings**: Reach goal in fewest swings
- **Collector**: Find all hidden collectibles

## Getting Help

- **In-Game Help**: Press `F1` or click Help button
- **Tutorial Replay**: Available from level select
- **Community**: GitHub Discussions for tips
- **Bug Reports**: GitHub Issues

## Next Steps

- Try [advanced movement techniques](ADVANCED_TECHNIQUES.md) (future)
- Read [architecture documentation](ARCHITECTURE.md) for developers
- Check [changelog](../CHANGELOG.md) for new features
- Contribute on [GitHub](https://github.com/snedea/gorilla-tag-fun)

---

**Happy Learning! 🦍📐🎮**
