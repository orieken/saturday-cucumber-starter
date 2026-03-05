# Using Saturday MCP Server

## Quick Start

The Saturday MCP Server enables AI-powered code generation for your test automation project. Use it with Claude Desktop to generate Sites, Pages, Flows, and Step Definitions.

## Setup (5 minutes)

### 1. Build the MCP Server

```bash
cd ../../saturday-mcp
go build -o bin/saturday-mcp ./cmd/saturday-mcp
```

### 2. Configure Claude Desktop

Edit `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "saturday": {
      "command": "/ABSOLUTE/PATH/TO/saturday-monorepo/saturday-mcp/bin/saturday-mcp"
    }
  }
}
```

Replace `/ABSOLUTE/PATH/TO/` with your actual path!

### 3. Restart Claude Desktop

## Usage

### Generate a Site Class

**Prompt:**
```
Use Saturday MCP to generate a Site class named "MyApp" with base URL "https://myapp.com" 
and pages: home, login, dashboard, settings
```

**Result:**
```typescript
// my-app-site.ts
import { BaseSite } from '@orieken/saturday-core';
// ... generated code ...
```

### Generate a Page Object

**Prompt:**
```
Generate a LoginPage for /login with elements:
- usernameInput (#username)
- passwordInput (#password)  
- submitButton (button[type="submit"])
- errorMessage (.error-message)
```

### Generate Step Definitions

**Prompt:**
```
Generate Cucumber step definitions for this feature:

Feature: User Login
  Scenario: Successful login
    Given I am on the login page
    When I enter username "user@example.com"
    And I enter password "password123"
    And I click the submit button
    Then I should see the dashboard
```

## Available Tools

| Tool | Status | Description |
|------|--------|-------------|
| `generate_site` | ✅ Ready | Generate Site classes |
| `generate_page` | 🚧 Coming | Generate Page Objects |
| `generate_flow` | 🚧 Coming | Generate Flow classes |
| `generate_steps` | 🚧 Coming | Generate step definitions |

## Tips

✅ **Be specific** - Include selectors, paths, and element types  
✅ **Provide context** - Mention the application domain  
✅ **Iterate** - Start simple, then refine  
✅ **Review code** - Always check generated code before committing  

## Troubleshooting

**MCP not showing in Claude?**
- Check path is absolute (no `~`)
- Verify binary exists and is executable
- Restart Claude completely

**Generation errors?**
- Check Claude logs: `~/Library/Logs/Claude/`
- Verify request format
- Try simpler requests first

## Learn More

- [Full MCP Documentation](../../saturday-mcp/README.md)
- [Saturday Framework Guide](../README.md)
- [Example Projects](../../apps/)
