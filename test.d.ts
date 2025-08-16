// AUTO-GENERATED FILE
// Do not edit manually.

// Roblox types must be available in your environment.

interface Workspace extends Instance {
    "Camera": Camera;
    "Baseplate": Workspace_Baseplate;
    "Terrain": Terrain;
    "SpawnLocation": Workspace_SpawnLocation;
}

interface Players extends Instance {}

interface Lighting extends Instance {
    "Sky": Sky;
    "SunRays": SunRaysEffect;
    "Atmosphere": Atmosphere;
    "Bloom": BloomEffect;
    "DepthOfField": DepthOfFieldEffect;
}

interface MaterialService extends Instance {}

interface ReplicatedFirst extends Instance {}

interface ReplicatedStorage extends Instance {}

interface ServerScriptService extends Instance {}

interface ServerStorage extends Instance {}

interface StarterGui extends Instance {}

interface StarterPack extends Instance {}

interface StarterPlayer extends Instance {
    "StarterPlayerScripts": StarterPlayerScripts;
    "StarterCharacterScripts": StarterCharacterScripts;
}

interface Teams extends Instance {}

interface SoundService extends Instance {}

interface TextChatService extends Instance {
    "ChatWindowConfiguration": ChatWindowConfiguration;
    "ChatInputBarConfiguration": ChatInputBarConfiguration;
    "BubbleChatConfiguration": TextChatService_BubbleChatConfiguration;
    "ChannelTabsConfiguration": ChannelTabsConfiguration;
}

interface Workspace_Baseplate extends Part {
    "Texture": Texture;
}

interface Workspace_SpawnLocation extends SpawnLocation {
    "Decal": Decal;
}

interface TextChatService_BubbleChatConfiguration extends BubbleChatConfiguration {
    "UIGradient": UIGradient;
    "ImageLabel": ImageLabel;
    "UICorner": UICorner;
    "UIPadding": UIPadding;
}

export type InstanceTreeType = {
    "Workspace": Workspace;
    "Players": Players;
    "Lighting": Lighting;
    "MaterialService": MaterialService;
    "ReplicatedFirst": ReplicatedFirst;
    "ReplicatedStorage": ReplicatedStorage;
    "ServerScriptService": ServerScriptService;
    "ServerStorage": ServerStorage;
    "StarterGui": StarterGui;
    "StarterPack": StarterPack;
    "StarterPlayer": StarterPlayer;
    "Teams": Teams;
    "SoundService": SoundService;
    "TextChatService": TextChatService;
};
