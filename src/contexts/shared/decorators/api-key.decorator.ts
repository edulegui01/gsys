import { SetMetadata } from "@nestjs/common";

export const API_KEY_NOT_REQUIRED = "apiKeyNotRequired";
export const NoApiKey = () => SetMetadata(API_KEY_NOT_REQUIRED, true);
