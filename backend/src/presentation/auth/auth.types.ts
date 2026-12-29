import { Request } from 'express';
import { PayloadToken } from '../../application';

/** Request de Express con el payload del token verificado (si lo hay). */
export type RequestAutenticado = Request & { user?: PayloadToken };
