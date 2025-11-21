#include "Ota.hpp"
#include <esp_log.h>
#include "esp_ota_ops.h"
#include "esp_log.h"
#include "esp_system.h"

static const char *LOG_TAG = "OTA";

static void espRestartAfter3S()
{
    vTaskDelay(pdMS_TO_TICKS(3000));

    esp_restart();
}

Ota::Ota(const OtaConfig &config) : config(config)
{
}

esp_err_t otaUpdateHandlerRoute(httpd_req_t *req)
{
    ESP_LOGI(LOG_TAG, "Starting update OTA.");

    esp_err_t err = ESP_OK;
    size_t firmware_size = 0;
    const esp_partition_t *ota_partition = NULL;
    esp_ota_handle_t ota_handle = 0;

    // Get the correct OTA partition (either ota_0 or ota_1)
    ota_partition = esp_ota_get_next_update_partition(NULL);
    if (ota_partition == NULL)
    {
        ESP_LOGE(LOG_TAG, "OTA partition not found.");

        httpd_resp_sendstr(req, "{\"message\":\"Firmware update failed\"}");

        return ESP_FAIL;
    }

    // Start OTA update
    err = esp_ota_begin(ota_partition, OTA_SIZE_UNKNOWN, &ota_handle);
    if (err != ESP_OK)
    {
        ESP_LOGE(LOG_TAG, "esp_ota_begin failed. Error = %d", err);

        httpd_resp_sendstr(req, "{\"message\":\"Firmware update failed\"}");

        return err;
    }

    // Create a temporary buffer for reading the firmware
    char ota_buffer[1024];
    int read_len = 0;

    // Read the firmware in chunks from the HTTP request and write to OTA partition
    while ((read_len = httpd_req_recv(req, ota_buffer, sizeof(ota_buffer))) > 0)
    {
        err = esp_ota_write(ota_handle, (const void *)ota_buffer, read_len);
        if (err != ESP_OK)
        {
            ESP_LOGE(LOG_TAG, "esp_ota_write failed. Error = %d", err);

            httpd_resp_sendstr(req, "{\"message\":\"Firmware update failed\"}");

            return err;
        }
    }

    if (read_len < 0)
    {
        ESP_LOGE(LOG_TAG, "OTA read error");

        httpd_resp_sendstr(req, "{\"message\":\"Firmware file corrupted\"}");

        return ESP_FAIL;
    }

    // End the OTA process
    err = esp_ota_end(ota_handle);
    if (err != ESP_OK)
    {
        ESP_LOGE(LOG_TAG, "esp_ota_end failed. Error = %d", err);

        httpd_resp_sendstr(req, "{\"message\":\"Firmware update failed\"}");

        return err;
    }

    // Set the next boot partition to the updated OTA partition
    err = esp_ota_set_boot_partition(ota_partition);
    if (err != ESP_OK)
    {
        ESP_LOGE(LOG_TAG, "esp_ota_set_boot_partition failed. Error = %d", err);

        httpd_resp_sendstr(req, "{\"message\":\"Firmware update failed\"}");

        return err;
    }

    ESP_LOGI(LOG_TAG, "OTA update completed successfully!");

    httpd_resp_sendstr(req, "{\"message\":\"Firmware updated\"}");

    espRestartAfter3S();

    return ESP_OK;
}

esp_err_t Ota::performOtaUpdate(void *source)
{
    // TODO
    // check version mismatch
    // request firmware
    // refactoring of to reuse code for update
    return ESP_OK;
}


void Ota::checkAndUpdateFromRemote()
{
    if (config.remoteSrc[0] != '\0')
    {
        // TODO
    }
}

void Ota::registerUploadFirmwareRoute(httpd_handle_t &server)
{
    if (config.localRoute[0] != '\0')
    {
        ESP_LOGI(LOG_TAG, "Registering OTA update route \"%s\"", config.localRoute);

        httpd_uri_t uriHandlerPostOtaUpdate = {
            .uri = config.localRoute,
            .method = HTTP_POST,
            .handler = otaUpdateHandlerRoute,
            .user_ctx = nullptr};

        httpd_register_uri_handler(server, &uriHandlerPostOtaUpdate);
    }
}