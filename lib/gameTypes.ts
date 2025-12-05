// Multiplayer game types

export interface Room {
  id: string;
  players: Player[];
  scene: MultiplayerScene;
  createdAt: Date;
  updatedAt: Date;
}

export interface Player {
  id: string;
  name: string;
  joinedAt: Date;
}

export interface MultiplayerScene {
  title?: string;
  text: string;
  choices: string[];
  threat: string;
  isEnding: boolean;
}
