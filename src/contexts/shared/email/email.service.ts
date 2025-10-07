import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import type SMTPTransport from "nodemailer/lib/smtp-transport";
import type SMTPConnection from "nodemailer/lib/smtp-connection";
import * as Handlebars from "handlebars";
import * as fs from "fs/promises";
import * as path from "path";

export interface EmailOptions {
  to: string | string[];
  subject: string;
  template?: string;
  context?: Record<string, unknown>;
  html?: string;
  text?: string;
}

@Injectable()
export class EmailService {
  private transporter!: Transporter;
  private templatesCache: Map<string, HandlebarsTemplateDelegate> = new Map();

  constructor(private readonly configService: ConfigService) {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    const host = this.configService.get<string>("smtp.host");
    const port = this.configService.get<number>("smtp.port");
    const user = this.configService.get<string>("smtp.user");
    const password = this.configService.get<string>("smtp.password");

    const auth: SMTPConnection.Credentials | undefined = user && password ? { user, pass: password } : undefined;

    const transportOptions: SMTPTransport.Options = {
      host,
      port,
      secure: port === 465,
      auth,
    };

    this.transporter = nodemailer.createTransport(transportOptions);
  }

  async sendEmail(options: EmailOptions): Promise<void> {
    const from = this.configService.get<string>("smtp.from");

    let html = options.html;

    if (options.template && options.context) {
      html = await this.renderTemplate(options.template, options.context);
    }

    await this.transporter.sendMail({
      from,
      to: Array.isArray(options.to) ? options.to.join(", ") : options.to,
      subject: options.subject,
      html,
      text: options.text,
    });
  }

  private async renderTemplate(
    templateName: string,
    context: Record<string, unknown>,
  ): Promise<string> {
    let template = this.templatesCache.get(templateName);

    if (!template) {
      const templatePath = path.join(
        process.cwd(),
        "src",
        "contexts",
        "shared",
        "email",
        "templates",
        `${templateName}.hbs`,
      );

      const templateContent = await fs.readFile(templatePath, "utf-8");
      template = Handlebars.compile(templateContent);
      this.templatesCache.set(templateName, template);
    }

    return template(context);
  }

  async sendWelcomeEmail(email: string, name: string): Promise<void> {
    await this.sendEmail({
      to: email,
      subject: "Welcome!",
      template: "welcome",
      context: { name },
    });
  }

  async sendPasswordResetEmail(
    email: string,
    resetToken: string,
  ): Promise<void> {
    await this.sendEmail({
      to: email,
      subject: "Password Reset Request",
      template: "password-reset",
      context: { resetToken },
    });
  }
}
