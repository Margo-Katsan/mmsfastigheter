import { z } from "zod";

import { propertySchema } from "./property";

export const projectSchema = propertySchema
  .omit({
    status: true,
  })
  .extend({
    apartmentsApproximate: z.boolean(),
  });