#!/usr/bin/env node

import express from 'express';
import fs from 'fs';
import signale from 'signale';

// Parse command line arguments
function parseArgs () {
    const args = process.argv.slice(2);
    const options = {
        port: process.env.RBXTSITS_PORT || 28354,
        output: process.env.RBXTSITS_OUTPUT || 'src/services.d.ts',
        help: false
    };

    for (let i = 0; i < args.length; i++) {
        const arg = args[i];

        if (arg === '--help' || arg === '-h') {
            options.help = true;
        } else if (arg === '--port' || arg === '-p') {
            if (i + 1 < args.length) {
                options.port = parseInt(args[i + 1], 10);
                i++; // Skip next argument since we consumed it
            } else {
                signale.error('--port flag requires a value');
                process.exit(1);
            }
        } else if (arg === '--output' || arg === '-o') {
            if (i + 1 < args.length) {
                options.output = args[i + 1];
                i++; // Skip next argument since we consumed it
            } else {
                signale.error('--output flag requires a value');
                process.exit(1);
            }
        } else if (arg.startsWith('--port=')) {
            options.port = parseInt(arg.split('=')[1], 10);
        } else if (arg.startsWith('--output=')) {
            options.output = arg.split('=')[1];
        } else {
            signale.warn(`Unknown argument: ${arg}`);
        }
    }

    return options;
}

const options = parseArgs();

// Show help menu if --help is present
if (options.help) {
    signale.info('Usage: npx rbxtsits [OPTIONS]');
    signale.info('Options:');
    signale.info('  -p, --port <PORT>      Set the port to listen on (default: 28354)');
    signale.info('  -o, --output <PATH>      Set the path to the output file (default: src/services.d.ts)');
    signale.info('  -h, --help             Show this help menu');
    signale.info('');
    signale.info('Examples:');
    signale.info('  npx rbxtsits --port 3000');
    signale.info('  npx rbxtsits --port=3000 --output=types/services.d.ts');
    signale.info('  npx rbxtsits -p 3000 -o types/services.d.ts');
    process.exit(0);
}

const app = express();
app.use(express.json());

// Use parsed options
const PORT = options.port;
const OUTPUT = options.output;

function generateInterfaceDefinition (serviceName, node, depth = 0) {
    const indent = '    '.repeat(depth);
    const childrenEntries = [];

    for (const child of node.children || []) {
        const childName = JSON.stringify(child.name);
        const robloxType = child.className;

        if (child.children && child.children.length > 0) {
            // Generate a nested interface for this child
            const childInterfaceName = `${serviceName}_${child.name.replace(/[^a-zA-Z0-9]/g, '_')}`;
            const childInterface = generateInterfaceDefinition(childInterfaceName, child, depth);
            childrenEntries.push(`${indent}    ${childName}: ${childInterfaceName};`);
            // Store child interface for later generation
            if (!generateInterfaceDefinition.childInterfaces) {
                generateInterfaceDefinition.childInterfaces = [];
            }
            generateInterfaceDefinition.childInterfaces.push({
                name: childInterfaceName,
                content: childInterface,
                baseType: robloxType
            });
        } else {
            childrenEntries.push(`${indent}    ${childName}: ${robloxType};`);
        }
    }

    return childrenEntries.join('\n');
}

function generateTypeScriptContent (trees) {
    const serviceNames = [
        'Workspace', 'Players', 'Lighting', 'MaterialService', 'ReplicatedFirst',
        'ReplicatedStorage', 'ServerScriptService', 'ServerStorage', 'StarterGui',
        'StarterPack', 'StarterPlayer', 'Teams', 'SoundService', 'TextChatService'
    ];

    // Reset child interfaces for each generation
    generateInterfaceDefinition.childInterfaces = [];

    const interfaceDefinitions = [];

    for (let i = 0; i < trees.length && i < serviceNames.length; i++) {
        const tree = trees[i];
        const serviceName = serviceNames[i];

        if (tree && tree.children && tree.children.length > 0) {
            const robloxType = tree.className;
            const childrenDef = generateInterfaceDefinition(serviceName, tree);

            if (childrenDef.trim()) {
                interfaceDefinitions.push(`interface ${serviceName} extends Instance {
${childrenDef}
}`);
            }
            else {
                interfaceDefinitions.push(`interface ${serviceName} extends Instance {}`);
            }
        } else {
            const robloxType = tree?.className || serviceName;
            interfaceDefinitions.push(`interface ${serviceName} extends Instance {}`);
        }
    }

    // Add child interfaces
    for (const childInterface of generateInterfaceDefinition.childInterfaces || []) {
        if (childInterface.content.trim()) {
            interfaceDefinitions.push(`interface ${childInterface.name} extends ${childInterface.baseType} {
${childInterface.content}
}`);
        } else {
            interfaceDefinitions.push(`interface ${childInterface.name} extends ${childInterface.baseType} {}`);
        }
    }

    // Create a type that maps service names to their interfaces
    const serviceTypeEntries = serviceNames.map(name => `    ${JSON.stringify(name)}: ${name};`);

    return `// AUTO-GENERATED FILE
// Do not edit manually.

// Roblox types must be available in your environment.

${interfaceDefinitions.join('\n\n')}

export type InstanceTreeType = {
${serviceTypeEntries.join('\n')}
};
`;
}

app.post('/write', (req, res) => {
    const body = req.body;
    if (!body || typeof body !== 'object') {
        return res.status(400).send('Missing or invalid JSON body.');
    }
    const trees = body; // body is already parsed JSON from express.json()

    const content = generateTypeScriptContent(trees);

    fs.writeFile(OUTPUT, content, (err) => {
        if (err) {
            return res.status(500).send('Failed to write to file.');
        }
        res.send(`Written to ${OUTPUT}`);
    });
});

app.listen(PORT, () => {
    signale.info(`Server running at http://localhost:${PORT}`);
});
