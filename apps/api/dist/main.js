"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.setGlobalPrefix('api');
    app.enableCors({
        origin: [
            'http://localhost:8005',
            'http://localhost:8080',
        ],
    });
    const port = Number(process.env.PORT ?? 3000);
    await app.listen(port);
    console.log(`PortalAssist disponível em http://localhost:${port}/api`);
}
void bootstrap();
//# sourceMappingURL=main.js.map