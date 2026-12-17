import { Controller, Get } from "@nestjs/common";

@Controller("health")
export class AppController {
  /**
   * Reports that the HTTP application is running.
   */
  @Get()
  getHealth(): { status: string } {
    return { status: "ok" };
  }
}
