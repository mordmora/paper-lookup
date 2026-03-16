# PaperLookup Frontend

This is the React frontend for the PaperLookup system.

## Setup

1.  Navigate to the `frontend` directory:
    ```bash
    cd frontend
    ```

2.  Install dependencies (already done if initialized by agent):
    ```bash
    npm install
    ```

## Development

To start the development server:

```bash
npm run dev
```

The application will run at `http://localhost:5173` (by default).

## Backend Connection

 The application expects the backend to be running at `http://localhost:8081`. 
 Ensure your backend is running before testing the search functionality.

## Project Structure

- `src/App.jsx`: Main view component matching the provided design.
- `src/App.css`: Specific styles for the main view.
- `src/index.css`: Global styles and font imports.
