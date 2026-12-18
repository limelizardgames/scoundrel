# Lime Lizard Games TV

Browser edition. Open [the TV hub](https://scoundrel.limelizardgames.com/tv/) on a computer and use HDMI or mirror its display to a compatible TV. Pair a gamepad to the computer. A streaming device running an ordinary mirroring session does not send its remote keys to the computer.

## Controls

Arrows or D-pad move, Enter or A selects, Esc or B goes back. M or Start shows controls. Y toggles favorites on the home screen. Browser keyboard, pointer, touch and standard Gamepad API input are supported. Some TV browsers reserve keys or lack the required APIs.

* Scoundrel uses TV controls for the cards and actions. X opens the flee prompt and Y opens the rules.
* BuildIt has eight sets. Select the correct piece, then select it again to place it. X gives a hint and Y undoes a step. Q/E or the shoulder buttons turn the view.
* In Free Build, move on the stud grid. Use X for color, Y for size, R/RT for rotation, Z/LT to undo and Enter/A to place.
* Texas 42 and Everbound are website links. Their tabs use their own input and login systems.

## Profiles

Player slots P1–P4 are local to the TV hub on this browser. The separate game sites have independent saves. The player menu exports a JSON backup and can restore it after confirmation. Export the file before clearing browser storage or switching devices. There is no automatic cloud synchronization.

## Phone pairing (beta)

Choose Pair phone and scan the QR within two minutes. Use two devices on the same Wi-Fi with Internet access. PeerJS Cloud handles signaling on demand. The controller uses a WebRTC data channel, with a one-use secret in the URL fragment, and sends button commands. Treat the QR as private. Only pair with trusted phones. Disconnect from the controller or the hub. Restricted networks may prevent pairing. Keep the controller page open.

## Maintenance

Serve the repository root over HTTP for local testing. The hub lives under /tv/ and uses the Scoundrel artwork and CSS from the parent directory. The hub contains TV-specific copies of the game logic, so standalone game updates must be tested and merged separately. Changes here leave the standalone sites untouched. No backend credentials are used. Do not publish any browser secrets in this directory.

Local dependencies include PeerJS 1.5.5 and qrcode 1.5.4 bundled for the browser, plus Outfit and Cinzel. Licenses are included in lib/ and build/OFL.txt.
