# Wykop Cleaner

A tool to remove all content (entries, links, comments, related links, conversations) from a Wykop account using API v3.

## Setup

1.  Install dependencies:
    ```bash
    npm install
    ```

2.  Run the tool:
    ```bash
    npm start
    ```

## Usage

The tool will ask for your API Token. You can obtain this token by authorizing the application. Since this is a CLI tool without a web server to handle redirects, you might need to manually generate a token or use an existing one.

Once authenticated, the tool will:
1.  Verify your username.
2.  Ask for confirmation to delete everything.
3.  Fetch all your content (entries, links, comments, etc.).
4.  Iterate through and delete each item.

**WARNING**: This action is irreversible.
