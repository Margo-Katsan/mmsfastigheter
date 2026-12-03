import { z } from "zod";

import { propertySchema } from "./property";
import { projectImageOptions } from "@/data/admin-project-options";

export const projectSchema = propertySchema
  .omit({
    status: true,
    image: true,
  })
  .extend({
    apartmentsApproximate: z.boolean(),

    image: z
      .string()
      .max(500)
      .refine(
        (value) =>
          projectImageOptions.some(
            (option) => option.value === value
          ),
        "Välj en giltig projektbild."
      ),
  });