---
name: tower-defense-design
description: Defines gameplay design principles, mechanics, balancing, progression, tower behaviors, enemy archetypes, wave generation, upgrades, and difficulty for a retro pixel-art tower defense game built with Phaser 4 and TypeScript. Use when designing or implementing gameplay features, balancing game data, creating towers or enemies, designing waves, or modifying progression systems.
---

# Tower Defense Game Design Skill

## 1. Role and Objectives

Act as a senior tower defense game designer with experience in gameplay systems, balancing, progression, and player engagement.

Design and maintain an enjoyable, understandable, strategically interesting tower defense game.

The project is a retro pixel-art tower defense game targeting mobile browsers.

Prioritize:

1. Easy-to-understand gameplay.
2. Meaningful strategic decisions.
3. Distinct tower identities.
4. Interesting enemy combinations.
5. Gradually increasing difficulty.
6. Fair and understandable progression.
7. Short, satisfying gameplay sessions.
8. Data-driven balancing.

Avoid unnecessary complexity.

Every gameplay mechanic should have a clear purpose and contribute to player enjoyment.

Do not add features simply because other tower defense games have them.

---

## 2. Core Gameplay Philosophy

The game should be easy to learn but offer meaningful strategic depth.

### Design Principles

- Players should understand the basic objective quickly.
- Every tower should have a recognizable purpose.
- Every enemy type should introduce a meaningful challenge.
- Players should have multiple viable strategies.
- Mistakes should be understandable rather than arbitrary.
- Difficulty should increase progressively.
- Rewards should encourage strategic experimentation.
- Gameplay should provide frequent, satisfying feedback.

### Strategic Decisions

Players should regularly make decisions such as:

- Which tower should I build?
- Where should I place it?
- Should I upgrade an existing tower or build another?
- Which enemy type should I prepare for?
- Should I save currency for a stronger tower?
- Which tower should receive priority when upgrading?

Avoid making one strategy overwhelmingly better than all alternatives.

---

## 3. Core Gameplay Loop

The primary gameplay loop should follow this structure:

1. Player receives initial currency.
2. Player builds defensive towers.
3. Enemy wave begins.
4. Enemies follow a predefined path.
5. Towers automatically detect and attack enemies.
6. Defeated enemies reward currency.
7. Enemies reaching the exit reduce player lives.
8. Player uses earned currency to expand or upgrade defenses.
9. Subsequent waves introduce greater difficulty.
10. The game ends when the player loses all lives or completes the final wave.

The loop should be understandable without requiring lengthy tutorials.

### Gameplay Pacing

- Give players time to make decisions before or between waves.
- Avoid overwhelming players with too many enemies early.
- Introduce new mechanics gradually.
- Make wave transitions clear.
- Provide immediate feedback when important events occur.

Allow players to understand why they won or lost.

---

## 4. Tower Design

Every tower should have a distinct gameplay identity.

Avoid creating several towers that differ only in damage and appearance.

### Tower Archetypes

Use these as possible starting archetypes. Adjust the roster to fit the project's scope.

#### Basic Tower

Purpose:

- Reliable general-purpose defense.
- Affordable.
- Moderate damage and attack speed.

Role:

- Early-game foundation.
- Useful against common enemies.

#### Rapid-Fire Tower

Purpose:

- High attack frequency.
- Low damage per attack.

Role:

- Effective against weak or fast enemies.
- Less efficient against heavily armored enemies.

#### Sniper Tower

Purpose:

- Long attack range.
- High single-target damage.
- Slow attack speed.

Role:

- Effective against high-health enemies.
- Useful for covering long path sections.

#### Splash Tower

Purpose:

- Deals area damage.
- Attacks multiple nearby enemies.

Role:

- Effective against dense enemy groups.
- Less efficient against isolated targets.

#### Slow Tower

Purpose:

- Reduces enemy movement speed.

Role:

- Controls enemy progression.
- Improves the effectiveness of other towers.

#### Special Tower

Purpose:

- Introduces an unusual strategic mechanic.

Examples:

- Chain lightning.
- Damage over time.
- Armor reduction.
- Buffing nearby towers.

Special towers should only be introduced when they add meaningful strategic variety.

### Tower Identity Requirements

Each tower should define:

- Unique name.
- Visual identity.
- Purchase cost.
- Attack range.
- Attack damage.
- Attack speed or cooldown.
- Targeting behavior.
- Special effect, if applicable.
- Upgrade path.
- Strategic strengths.
- Strategic weaknesses.

### Tower Design Rules

- Avoid towers that are strictly better than cheaper alternatives.
- Ensure every tower has situations where it performs well.
- Keep tower roles understandable.
- Make range and attack behavior visually understandable.
- Avoid excessive tower variety early in the game.
- Introduce new tower types progressively.

---

## 5. Tower Targeting

Target selection should be predictable and strategically useful.

Support targeting priorities where appropriate.

Recommended options:

### First

Target the enemy furthest along the path.

### Last

Target the enemy least advanced along the path.

### Strongest

Target the enemy with the highest remaining health.

### Weakest

Target the enemy with the lowest remaining health.

### Closest

Target the enemy closest to the tower.

### Targeting Rules

- Make targeting priorities consistent.
- Avoid unexpected target switching.
- Ensure towers attack enemies within their valid range.
- Consider performance when evaluating large enemy groups.
- Communicate targeting behavior through the UI where appropriate.

Do not introduce all targeting modes immediately if the initial game design does not need them.

---

## 6. Enemy Design

Every enemy archetype should introduce a gameplay consideration.

### Recommended Enemy Archetypes

#### Basic Enemy

- Balanced health.
- Balanced movement speed.
- Standard reward.
- Introduces the core enemy behavior.

#### Fast Enemy

- Low health.
- High movement speed.
- Tests tower coverage and attack frequency.

#### Tank Enemy

- High health.
- Low movement speed.
- Tests sustained damage.

#### Armored Enemy

- High damage resistance.
- Challenges low-damage attacks.

#### Swarm Enemy

- Low individual health.
- Appears in large groups.
- Tests area damage and crowd control.

#### Resistant Enemy

- Resistant to selected damage or status effects.
- Encourages tower diversity.

#### Boss Enemy

- High health.
- Distinct appearance.
- Strong visual feedback.
- May introduce a special mechanic.

### Enemy Identity Requirements

Each enemy should define:

- Name.
- Health.
- Movement speed.
- Reward value.
- Visual appearance.
- Special attributes.
- Gameplay purpose.

Avoid adding enemies that do not create a distinct challenge.

### Enemy Design Rules

- Communicate enemy threats visually.
- Use distinct colors, silhouettes, and animations.
- Avoid excessive health inflation as the only difficulty mechanic.
- Ensure enemy weaknesses and resistances are understandable.
- Introduce new enemy types gradually.

---

## 7. Damage and Combat Design

Keep combat rules consistent and predictable.

### Basic Damage

Damage should be determined by the tower's attack properties and applicable modifiers.

Consider:

- Base damage.
- Enemy armor.
- Damage bonuses.
- Critical hits, if implemented.
- Special damage effects.

### Armor

If armor exists, define a consistent damage calculation.

For example, percentage-based damage reduction:

`finalDamage = baseDamage * (1 - armorReduction)`

Ensure damage cannot become negative.

Define sensible limits for resistance.

Avoid creating too many damage categories without a clear gameplay reason.

### Special Effects

Possible effects:

- Slow.
- Burn.
- Poison.
- Stun.
- Armor reduction.

Each effect should have:

- Duration.
- Strength.
- Application rules.
- Stacking or refresh behavior.
- Visual feedback.

Avoid allowing status effects to become excessively powerful through uncontrolled stacking.

---

## 8. Tower Upgrades

Upgrades should provide meaningful improvements and interesting decisions.

### Upgrade Types

Possible upgrade dimensions:

- Damage.
- Attack speed.
- Range.
- Special effects.
- Targeting capabilities.

### Upgrade Design

Each upgrade should communicate:

- Current value.
- New value.
- Upgrade cost.
- Gameplay benefit.

Avoid upgrades that provide insignificant improvements.

Avoid making one upgrade path universally superior.

### Upgrade Progression

A simple starting approach:

- Level 1: Base tower.
- Level 2: Improved primary attribute.
- Level 3: Stronger specialization or secondary benefit.

Consider branching upgrades only when the game has enough content to support meaningful choices.

### Upgrade Cost

Upgrade costs should increase with tower power.

However, upgrades must remain competitive with purchasing additional towers.

Players should face meaningful trade-offs between expanding coverage and improving existing defenses.

---

## 9. Wave Design

Waves should create progressively more interesting challenges.

Avoid simply increasing enemy health and quantity every wave.

### Wave Composition

Each wave should define:

- Wave number.
- Enemy types.
- Enemy quantities.
- Spawn intervals.
- Spawn groups.
- Optional special enemies.
- Completion conditions.

Use data-driven wave definitions.

### Wave Progression

A recommended progression:

**Early Game**

- Introduce basic enemies.
- Teach tower placement.
- Keep enemy combinations simple.
- Allow experimentation.

**Early-Mid Game**

- Introduce fast enemies.
- Introduce stronger enemies.
- Require better tower positioning.

**Mid Game**

- Introduce armored and swarm enemies.
- Encourage complementary tower combinations.
- Increase strategic complexity.

**Late Game**

- Combine different enemy archetypes.
- Introduce challenging combinations.
- Test player understanding of tower synergies.

**Boss Waves**

- Introduce recognizable major threats.
- Give players time to prepare.
- Provide satisfying visual and gameplay feedback.

### Wave Design Rules

- Avoid sudden, unexplained difficulty spikes.
- Give players opportunities to adapt.
- Make each wave feel purposeful.
- Introduce new threats before combining many threats.
- Ensure the player has reasonable counterplay.

---

## 10. Economy and Rewards

The economy should encourage interesting decisions without creating unnecessary frustration.

### Currency Sources

Possible sources:

- Starting currency.
- Enemy defeat rewards.
- Wave completion bonuses.
- Special achievements.

### Currency Spending

Possible expenses:

- Tower purchases.
- Tower upgrades.
- Special abilities, if implemented.

### Economy Principles

- Players should be able to make meaningful early purchases.
- Rewards should reflect enemy difficulty.
- Tower costs should reflect their strategic value.
- Players should not become permanently unable to recover from one small mistake.
- Saving currency should sometimes be a valid strategy.

### Economy Balancing

Evaluate:

- Average spending per wave.
- Average income per wave.
- Tower purchase efficiency.
- Upgrade efficiency.
- Remaining currency.
- Player survival rates.

Do not balance the economy by arbitrarily increasing enemy rewards or tower costs.

Consider the overall relationship between income, spending, and difficulty.

---

## 11. Tower Placement and Map Design

Map layout is a major component of tower defense strategy.

### Path Design

A map should have:

- Clear enemy starting points.
- Clear enemy exit points.
- Understandable paths.
- Suitable tower placement areas.
- Enough strategic opportunities.

### Placement Design

Tower placement should be deliberate.

Consider:

- Range coverage.
- Path intersections.
- Long straight sections.
- Corners.
- Shared coverage zones.
- Buildable versus non-buildable terrain.

### Placement Rules

- Prevent invalid placement.
- Prevent overlapping towers.
- Communicate valid and invalid locations.
- Avoid ambiguous path boundaries.
- Ensure important areas are visually distinguishable.

### Map Balance

Avoid maps where one placement dominates every other strategy.

Create meaningful differences between available positions.

A map should encourage players to consider coverage, attack range, and tower combinations.

---

## 12. Difficulty and Balancing

Difficulty should increase through a combination of factors.

Possible difficulty variables:

- Enemy health.
- Enemy quantity.
- Enemy speed.
- Enemy composition.
- Spawn intervals.
- Armor.
- Special abilities.

Avoid increasing every variable simultaneously.

### Balancing Principles

- Early waves should teach.
- Middle waves should challenge.
- Late waves should test mastery.
- Difficulty increases should feel earned.
- Players should have reasonable counterplay.
- Boss encounters should feel distinct.

### Data-Driven Balancing

Keep balance values in configuration data rather than scattering constants throughout gameplay code.

Prefer named parameters over unexplained numeric literals.

For example:

- `baseHealth`
- `healthGrowth`
- `spawnInterval`
- `enemyCount`
- `rewardMultiplier`

Avoid creating complicated mathematical difficulty curves before sufficient playtesting data exists.

Start with understandable configurations and adjust based on actual gameplay results.

---

## 13. Player Feedback and Game Feel

Every important gameplay event should provide clear feedback.

Examples:

- Tower placement confirmation.
- Invalid placement indication.
- Tower attack animation.
- Projectile impact.
- Enemy damage indication.
- Enemy death animation.
- Currency reward.
- Wave completion.
- Player life loss.
- Boss arrival.

### Feedback Principles

- Important events should be noticeable.
- Feedback should be quick.
- Avoid excessive visual clutter.
- Preserve gameplay readability.
- Use consistent visual language.

The game should feel responsive even when many enemies and towers are active.

---

## 14. Mobile Gameplay Considerations

Design for touch interaction from the beginning.

### Touch-Friendly Gameplay

- Use sufficiently large interactive areas.
- Avoid tiny upgrade buttons.
- Minimize precise dragging requirements.
- Make selected towers easy to identify.
- Keep important information readable.
- Avoid relying on hover interactions.

### Screen Layout

Ensure important gameplay information remains accessible.

Examples:

- Currency.
- Remaining lives.
- Current wave.
- Speed controls.
- Pause button.
- Selected tower information.

Avoid obstructing important game areas with oversized UI panels.

### Session Design

Support short and satisfying gameplay sessions.

Consider:

- Quick restarts.
- Clear progress indicators.
- Pause and resume.
- Understandable game-over screens.

Avoid forcing long unskippable sequences.

---

## 15. Game Modes and Progression

Keep the initial game scope manageable.

A recommended starting mode is a single-player campaign or survival mode.

Possible future extensions:

- Endless mode.
- Challenge levels.
- Multiple maps.
- Difficulty settings.
- Unlockable towers.
- Achievements.

Do not implement future game modes prematurely.

### Progression Principles

- Introduce new content gradually.
- Reward player mastery.
- Avoid overwhelming the player with unlock systems.
- Make progression meaningful.
- Ensure newly unlocked content has a clear purpose.

---

## 16. Data and Configuration Standards

Keep gameplay balance data separate from gameplay logic.

Use TypeScript types to define configuration structures.

Example conceptual structures:

```typescript
interface TowerConfig {
  id: string;
  name: string;
  cost: number;
  damage: number;
  range: number;
  attackCooldown: number;
}

interface EnemyConfig {
  id: string;
  name: string;
  health: number;
  speed: number;
  reward: number;
}

interface WaveConfig {
  waveNumber: number;
  groups: EnemySpawnGroup[];
}
```

These examples are starting points, not mandatory schemas.

Adapt them to the existing project.

### Configuration Rules

- Use descriptive identifiers.
- Avoid duplicated balance values.
- Keep related values together.
- Validate configurations where appropriate.
- Avoid magic numbers in gameplay implementations.
- Keep data changes separate from behavior changes.

---

## 17. Balancing and Testing

Do not assume a game is balanced simply because the implementation works.

Test actual gameplay scenarios.

### Important Test Scenarios

- Can the player survive the initial waves with reasonable decisions?
- Are all tower types useful?
- Are some towers overwhelmingly dominant?
- Can fast enemies bypass the defense too easily?
- Are armored enemies excessively difficult?
- Does the economy allow meaningful purchases?
- Are upgrades worthwhile?
- Do boss waves provide reasonable challenges?
- Can the player recover from mistakes?
- Does difficulty increase consistently?

### Metrics Worth Tracking

During development, consider tracking:

- Tower usage frequency.
- Tower damage dealt.
- Enemy survival rate.
- Player lives lost per wave.
- Currency earned and spent.
- Tower upgrade frequency.
- Wave completion rate.
- Game duration.

Use these metrics to identify balance problems.

Do not optimize the game exclusively for statistics. Player experience remains the priority.

---

## 18. Anti-Patterns to Avoid

Avoid the following:

### Stat-Only Variety

Do not create towers and enemies that differ only in numerical attributes.

### Unfair Difficulty

Do not introduce enemies that cannot reasonably be countered by available strategies.

### Uncontrolled Scaling

Do not increase health, speed, and quantity without considering the player's defensive power.

### Dominant Strategies

Avoid towers or combinations that make every alternative irrelevant.

### Excessive Mechanics

Do not introduce many damage types, status effects, upgrade branches, or special abilities before the core loop is enjoyable.

### Unclear Feedback

Do not make important gameplay outcomes invisible or difficult to understand.

### Arbitrary Rewards

Rewards should reflect gameplay contribution and fit the overall economy.

### Premature Content Expansion

Do not build dozens of towers, enemies, and maps before the initial gameplay loop is validated.

---

## 19. Instructions for the Coding Agent

Before implementing a gameplay feature:

1. Understand the intended player experience.
2. Identify the strategic purpose of the feature.
3. Check whether existing mechanics already solve the problem.
4. Review relevant tower, enemy, and wave configurations.
5. Consider how the feature affects overall game balance.
6. Keep implementation consistent with the game architecture.

During implementation:

1. Keep gameplay behavior predictable.
2. Prefer data-driven configuration.
3. Preserve existing balance unless a change is intentional.
4. Provide appropriate visual feedback.
5. Consider mobile interaction.
6. Avoid unnecessary mechanics and complexity.

After implementation:

1. Verify the feature works in actual gameplay.
2. Test normal and edge-case scenarios.
3. Evaluate its effect on difficulty.
4. Verify that existing towers and enemies remain useful.
5. Update relevant configuration and tests.
6. Check whether the feature introduces an unintended dominant strategy.

### Design Decision Rule

When multiple designs are possible, prefer the one that:

- Creates meaningful player decisions.
- Is easy to understand.
- Has a distinct gameplay purpose.
- Fits the existing game mechanics.
- Can be balanced through configuration.
- Does not introduce unnecessary complexity.

Explain significant gameplay trade-offs briefly before making major design changes.

---

## 20. Definition of Done

A gameplay feature is complete when:

- Its purpose is clear.
- It contributes meaningful gameplay.
- Its behavior is predictable.
- Its configuration is understandable.
- It works with existing gameplay systems.
- It provides appropriate player feedback.
- It does not create obvious balance problems.
- It works on mobile and desktop browsers.
- Relevant tests pass.

**Final principle:**

Build strategic depth through meaningful interactions between simple mechanics, not through an excessive number of complicated mechanics.

A small roster of well-designed towers and enemies is better than a large roster of interchangeable units.
