# Game Mechanics

## Fear System

The fear meter ranges from 0-100 and affects game intensity:

### Fear Thresholds

- **0-30 (Calm)**: Low intensity, atmospheric exploration
- **31-60 (Uneasy)**: Medium intensity, building tension
- **61-85 (Frightened)**: High intensity, urgent situations
- **86-100 (Terror)**: Critical intensity, peak horror

### Fear Escalation

When fear crosses thresholds:
- Narrative tone becomes more urgent
- Fatal outcome probability increases by 15% per tier
- Enemy encounters become more frequent
- Puzzle difficulty increases

## Threat Level

Ranges from 0-10, representing immediate danger:
- Influences fear meter multiplier
- Affects death probability
- Changes based on player choices:
  - High risk choices: +1 threat
  - Low risk choices: -1 threat
  - Medium risk: no change

## Choice System

Each scene presents 2-3 choices with risk levels:

### Risk Levels

- **Low (✓)**: Safer option, minimal fear increase
- **Medium (⚠)**: Balanced risk/reward
- **High (☠)**: Dangerous, high fear increase, possible death

### Death Probability

Only high-risk choices can result in death:
- Base probability: 10%
- Fear bonus: +30% if fear > 85, +15% if fear > 60
- Threat bonus: threat level / 50
- Maximum: 60%

## Checkpoint System

Checkpoints are automatically created:
- At key story moments
- When `canCheckpoint` is true
- Maximum 5 checkpoints per session
- 70% chance when conditions are met

## Progression Guarantee

The game ensures you can always progress:
- Every scene has at least 2 choices
- At least one choice is not high-risk
- If validation fails, a safe "Look for another way" option is added

## Content Guidelines

All content maintains PG-13 boundaries:
- Psychological horror focus
- No explicit gore or violence
- No sexual content
- Horror through implication and atmosphere
