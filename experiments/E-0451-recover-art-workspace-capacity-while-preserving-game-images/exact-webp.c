#include <stddef.h>
#include <stdint.h>
#include <webp/encode.h>

size_t encode_exact_rgba(const uint8_t *pixels, int width, int height,
                         int method, float quality, uint8_t **result) {
    WebPConfig config;
    WebPPicture picture;
    WebPMemoryWriter writer;
    if (!WebPConfigInit(&config) || !WebPPictureInit(&picture)) {
        return 0;
    }

    config.lossless = 1;
    config.exact = 1;
    config.quality = quality;
    config.method = method;
    picture.use_argb = 1;
    picture.width = width;
    picture.height = height;
    if (!WebPPictureImportRGBA(&picture, pixels, width * 4)) {
        WebPPictureFree(&picture);
        return 0;
    }

    WebPMemoryWriterInit(&writer);
    picture.writer = WebPMemoryWrite;
    picture.custom_ptr = &writer;
    int encoded = WebPEncode(&config, &picture);
    WebPPictureFree(&picture);
    if (!encoded) {
        WebPMemoryWriterClear(&writer);
        return 0;
    }
    *result = writer.mem;
    return writer.size;
}
