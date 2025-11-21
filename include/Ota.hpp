#ifndef OTA_HPP
#define OTA_HPP

#include <esp_http_server.h>

struct OtaConfig
{
  char remoteSrc[50];
  char localRoute[100];
};

class Ota
{
private:
  const OtaConfig &config;
  esp_err_t performOtaUpdate(void *source);

public:
  Ota(const OtaConfig &config);
  void registerUploadFirmwareRoute(httpd_handle_t &server);
  void checkAndUpdateFromRemote();
};

#endif
