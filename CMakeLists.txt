idf_component_register(SRCS "Ota.cpp"
                    REQUIRES esp_http_server app_update
                    INCLUDE_DIRS "include")
