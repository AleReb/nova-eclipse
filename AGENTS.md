# Nova Eclipse

- Use English for code and comments. Keep player-facing copy in Spanish.
- The game is authored directly in `dist/`. It is tracked source, not disposable build output. Preserve the load order in `dist/index.html`.
- Run `npm test` from the repository root. Preview with `npm start`. No package installation or build is needed.
- For gameplay changes, check the main run and simulator. Check the portrait harness after changing animation or sprites.
- Keep the PC and assistant changes together in AleReb/nova-eclipse. Read the latest branch head before editing, preserve others' work, and use a feature branch and a pull request for concurrent development.
- Hosting is separate. When publishing a requested update to the existing Nova Eclipse Site, compare the deployed revision to the integrated GitHub changes and preserve the current audience. Never commit credentials or local session state.
