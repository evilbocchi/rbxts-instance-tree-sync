local HttpService = game:GetService("HttpService")
local RunService = game:GetService("RunService")

local INTERVAL = 2 -- seconds
local function getEndpoint()
    local currentPort = workspace:GetAttribute("InstanceTreeSyncPort") or 28354
    return `http://localhost:{currentPort}/write`
end

local connection = nil

local function serializeInstanceTree(instance)
    local node = {
        name = instance.Name,
        className = instance.ClassName,
        children = {},
    }

    for _, child in ipairs(instance:GetChildren()) do
        local childNode = serializeInstanceTree(child)
        if childNode then
            table.insert(node.children, childNode)
        end
    end
    return node
end


local function sendInstanceTree()
    local trees = {
        serializeInstanceTree(game:GetService("Workspace")),
        serializeInstanceTree(game:GetService("Players")),
        serializeInstanceTree(game:GetService("Lighting")),
        serializeInstanceTree(game:GetService("MaterialService")),
        serializeInstanceTree(game:GetService("ReplicatedFirst")),
        serializeInstanceTree(game:GetService("ReplicatedStorage")),
        serializeInstanceTree(game:GetService("ServerScriptService")),
        serializeInstanceTree(game:GetService("ServerStorage")),
        serializeInstanceTree(game:GetService("StarterGui")),
        serializeInstanceTree(game:GetService("StarterPack")),
        serializeInstanceTree(game:GetService("StarterPlayer")),
        serializeInstanceTree(game:GetService("Teams")),
        serializeInstanceTree(game:GetService("SoundService")),
        serializeInstanceTree(game:GetService("TextChatService")),
    }
    local json = HttpService:JSONEncode(trees)
    local success, err = pcall(function()
        HttpService:PostAsync(getEndpoint(), json, Enum.HttpContentType.ApplicationJson)
    end)
    print(success, err)
end

local lastSend = 0
task.spawn(function()
	connection = RunService.Heartbeat:Connect(function(dt)
		if  tick() - lastSend >= INTERVAL then
			sendInstanceTree()
			lastSend = tick()
		end
	end)
end)

plugin.Unloading:Connect(function()
	if connection then
		connection:Disconnect()
	end
end)