# OTA updates server

Ota updates server for esp32.

## How to upload new firmwares

### Via file system

- Create new folder with semantic version name inside 'firmwares' folder
- This new folder should contain two files:
    - meta.json
    - firmware.bin

`meta.json` example:
```json
{
    "version": "0.0.3", // same version like folder for this update is named
    "from": "0.0.2", // from which version is allowed to update into current (make sense if you have migrations, etc.), this field could be skipped if it's allowed to update from any version into current
}
```

### Via api

// TODO

## How to run app

```
npm start
```