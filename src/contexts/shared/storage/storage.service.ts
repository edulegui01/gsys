import { Injectable, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as Minio from "minio";
import { Readable } from "stream";

@Injectable()
export class StorageService implements OnModuleInit {
  private minioClient!: Minio.Client;
  private bucketName!: string;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    this.bucketName = this.configService.get<string>("minio.bucket")!;

    this.minioClient = new Minio.Client({
      endPoint: this.configService.get<string>("minio.endpoint")!,
      port: this.configService.get<number>("minio.port")!,
      useSSL: this.configService.get<boolean>("minio.useSSL")!,
      accessKey: this.configService.get<string>("minio.accessKey")!,
      secretKey: this.configService.get<string>("minio.secretKey")!,
    });

    await this.ensureBucketExists();
  }

  private async ensureBucketExists(): Promise<void> {
    const bucketExists = await this.minioClient.bucketExists(this.bucketName);

    if (!bucketExists) {
      await this.minioClient.makeBucket(this.bucketName, "us-east-1");
    }
  }

  async uploadFile(
    fileName: string,
    file: Buffer | Readable,
    metadata?: Record<string, string>,
  ): Promise<string> {
    const size = file instanceof Buffer ? file.length : undefined;
    await this.minioClient.putObject(this.bucketName, fileName, file, size, metadata);
    return fileName;
  }

  async getFile(fileName: string): Promise<Readable> {
    return this.minioClient.getObject(this.bucketName, fileName);
  }

  async deleteFile(fileName: string): Promise<void> {
    await this.minioClient.removeObject(this.bucketName, fileName);
  }

  async getFileUrl(fileName: string, expirySeconds = 3600): Promise<string> {
    return this.minioClient.presignedGetObject(
      this.bucketName,
      fileName,
      expirySeconds,
    );
  }

  async listFiles(prefix?: string): Promise<string[]> {
    const stream = this.minioClient.listObjects(this.bucketName, prefix, true);
    const files: string[] = [];

    return new Promise((resolve, reject) => {
      stream.on("data", (obj) => {
        if (obj.name) {
          files.push(obj.name);
        }
      });
      stream.on("error", reject);
      stream.on("end", () => resolve(files));
    });
  }
}
