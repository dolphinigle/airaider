#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <webp/encode.h>

static int write_bytes(const uint8_t *data, size_t size, const WebPPicture *picture)
{
    (void)picture;
    return fwrite(data, 1, size, stdout) == size;
}

int main(int argc, char **argv)
{
    if (argc != 3) {
        return 1;
    }
    int width = atoi(argv[1]);
    int height = atoi(argv[2]);
    if (width < 1 || height < 1 || width > WEBP_MAX_DIMENSION || height > WEBP_MAX_DIMENSION) {
        return 1;
    }

    WebPConfig config;
    WebPPicture picture;
    if (!WebPConfigInit(&config) || !WebPPictureInit(&picture)) {
        return 1;
    }
    config.lossless = 1;
    config.exact = 1;
    picture.width = width;
    picture.height = height;
    picture.use_argb = 1;
    picture.writer = write_bytes;

    size_t size = (size_t)width * height * 4;
    uint8_t *pixels = malloc(size);
    int success = pixels && fread(pixels, 1, size, stdin) == size
        && WebPPictureImportRGBA(&picture, pixels, width * 4)
        && WebPEncode(&config, &picture) && fflush(stdout) == 0;
    free(pixels);
    WebPPictureFree(&picture);
    return success ? 0 : 1;
}
