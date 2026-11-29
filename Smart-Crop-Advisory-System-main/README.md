# KrishiVaani

A browser-based prototype for exploring how agricultural information could be organized in one place. This version concentrates on the farmer-facing interface rather than backend infrastructure.

The [Agri directory](Agri/) contains a dashboard, weather and disease information, crop planning, a crop calendar, community pages, a shopkeeper directory, organic farming guidance and a chat interface. The styling supports light and dark themes.

## Running the interface

Serve the Agri folder with a local static server:

```sh
cd Agri
python3 -m http.server 8000
```

Visit http://localhost:8000. See [GETTING_STARTED.md](Agri/GETTING_STARTED.md) for additional project notes.

The frontend uses HTML, CSS, JavaScript, browser local storage, Font Awesome and Google Fonts. Some screens use static information or simulated responses; live data and prediction accuracy are not established by this frontend alone.

## Working on the project

Pages and their associated styles and scripts are grouped under Agri. Crop recommendation, yield prediction, soil health and other modules have separate folders. When connecting a real service, document its data source, input validation and failure cases rather than silently replacing mock responses.
