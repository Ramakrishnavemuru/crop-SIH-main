# KrishiVaani

A frontend prototype for bringing everyday agricultural information into one place. The [Agri folder](Agri/) contains the dashboard, weather and disease pages, crop calendar, planning tools, community pages, shopkeeper directory, organic farming guidance and chat interface.

## Open the project

```sh
cd Agri
python3 -m http.server 8000
```

Visit http://localhost:8000. More notes are in [GETTING_STARTED.md](Agri/GETTING_STARTED.md).

The interface uses HTML, CSS, JavaScript, local storage, Font Awesome and Google Fonts, with light and dark themes. Some responses and information are simulated.

Crop recommendation, yield prediction and soil health have separate folders. When connecting live services, document the data source, validation and error handling. The current frontend alone does not establish prediction accuracy.
