import { GoogleGenerativeAI } from '@google/generative-ai';
import { GameState, Scene, Choice } from '@/types';
import { v4 as uuidv4 } from 'uuid';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;

export async function generateScene(
  gameState: GameState,
  playerAction: string,
  crossedThreshold: boolean
): Promise<Scene> {
  const tone = getFearTone(gameState.fearMeter);
  const systemPrompt = buildSystemPrompt(gameState, tone);
  const userPrompt = buildUserPrompt(gameState, playerAction, crossedThreshold);

  let lastError: Error | null = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const prompt = `${systemPrompt}\n\n${userPrompt}`;

      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 800,
        },
      });

      const content = result.response.text();
      if (!content) {
        throw new Error('Empty response from AI');
      }

      const scene = parseAIResponse(content, gameState);
      const validatedScene = ensureProgression(scene);

      return validatedScene;
    } catch (error) {
      lastError = error as Error;
      if (attempt < MAX_RETRIES - 1) {
        await new Promise(resolve => setTimeout(resolve, RETRY_DELAY * Math.pow(2, attempt)));
      }
    }
  }

  return generateFallbackScene(gameState, playerAction);
}

function buildSystemPrompt(gameState: GameState, tone: string): string {
  return `You are a horror game master creating atmospheric scenes in second person perspective.

Current Game State:
- Fear Level: ${gameState.fearMeter}/100
- Threat Level: ${gameState.threatLevel}/10
- Location: ${gameState.currentLocation}
- Player Health: ${gameState.playerStats.health}
- Player Sanity: ${gameState.playerStats.sanity}

Style Requirements:
- Use "you" perspective exclusively
- ${tone} intensity horror
- No humor, maintain constant tension
- PG-13 content (psychological horror, no explicit gore/sexual content)
- Provide 2-3 clear choices
- Ensure at least one choice allows progression
- Focus on atmosphere, dread, and psychological tension

Response Format (JSON):
{
  "narrative": "2-3 paragraphs of atmospheric description",
  "location": "brief location name",
  "threat": "immediate danger or mystery",
  "choices": [
    {"text": "choice description", "riskLevel": "low|medium|high"},
    {"text": "choice description", "riskLevel": "low|medium|high"}
  ],
  "fearImpact": 5-15,
  "intensity": "low|medium|high|critical",
  "tags": ["exploration", "puzzle", "combat", etc],
  "canCheckpoint": true|false
}`;
}

function buildUserPrompt(gameState: GameState, playerAction: string, crossedThreshold: boolean): string {
  let prompt = `The player chose: "${playerAction}"\n\nGenerate the next scene.`;

  if (crossedThreshold) {
    prompt += `\n\nIMPORTANT: The player's fear has crossed a critical threshold. Significantly increase the horror intensity and urgency.`;
  }

  if (gameState.fearMeter > 85) {
    prompt += `\n\nThe player is at maximum fear. This should be peak horror intensity.`;
  }

  return prompt;
}

function parseAIResponse(content: string, gameState: GameState): Scene {
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const parsed = JSON.parse(jsonMatch[0]);

    const choices: Choice[] = parsed.choices.map((c: any) => ({
      id: uuidv4(),
      text: c.text,
      riskLevel: c.riskLevel || 'medium',
      requiresItem: c.requiresItem,
    }));

    return {
      narrative: parsed.narrative,
      location: parsed.location || gameState.currentLocation,
      threat: parsed.threat,
      choices,
      fearImpact: parsed.fearImpact || 10,
      metadata: {
        intensity: parsed.intensity || 'medium',
        tags: parsed.tags || [],
        canCheckpoint: parsed.canCheckpoint !== false,
      },
    };
  } catch (error) {
    throw new Error('Failed to parse AI response');
  }
}

function ensureProgression(scene: Scene): Scene {
  if (validateSceneProgression(scene)) {
    return scene;
  }

  scene.choices.push({
    id: uuidv4(),
    text: "Look for another way forward",
    riskLevel: 'low',
  });

  return scene;
}

function validateSceneProgression(scene: Scene): boolean {
  const safeChoices = scene.choices.filter(c => c.riskLevel !== 'high');
  return safeChoices.length > 0 && scene.choices.length >= 2;
}

function getFearTone(fearMeter: number): string {
  if (fearMeter >= 86) return 'desperate, peak horror';
  if (fearMeter >= 61) return 'urgent, high intensity';
  if (fearMeter >= 31) return 'tense, medium intensity';
  return 'atmospheric, building tension';
}

function generateFallbackScene(gameState: GameState, playerAction: string): Scene {
  const templates = [
    {
      narrative: "You move cautiously through the darkness. Every shadow seems to writhe with malevolent intent. The air grows colder, and you sense something watching you from just beyond your vision.",
      threat: "Unseen presence stalking you",
    },
    {
      narrative: "The floorboards creak beneath your feet as you proceed. Dust motes dance in the dim light filtering through cracked windows. A distant sound echoes through the halls—footsteps, or something worse.",
      threat: "Unknown entity approaching",
    },
    {
      narrative: "Your breath comes in short gasps as you press forward. The walls seem to close in around you, covered in peeling wallpaper that reveals disturbing patterns beneath. Something is very wrong here.",
      threat: "Reality distorting around you",
    },
  ];

  const template = templates[Math.floor(Math.random() * templates.length)];

  return {
    narrative: template.narrative,
    location: gameState.currentLocation,
    threat: template.threat,
    choices: [
      {
        id: uuidv4(),
        text: "Continue forward carefully",
        riskLevel: 'medium',
      },
      {
        id: uuidv4(),
        text: "Search the area for clues",
        riskLevel: 'low',
      },
      {
        id: uuidv4(),
        text: "Move quickly to the next room",
        riskLevel: 'high',
      },
    ],
    fearImpact: 8,
    metadata: {
      intensity: getFearTone(gameState.fearMeter).includes('peak') ? 'critical' : 'medium',
      tags: ['exploration'],
      canCheckpoint: true,
    },
  };
}
