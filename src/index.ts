import { ResultLikeSymbol, type ResultLikeUnion } from "retuple-symbols";

export type betterthrow = typeof betterthrow;
export type error = typeof error;
export type group = typeof group;

export type ErrorCodes<T extends BetterThrowInfer> =
  T extends BetterThrowInfer<infer TCodes, any, any> ? TCodes : never;

export type Errors<
  T extends BetterThrowInfer,
  K extends ErrorCodes<T> = ErrorCodes<T>,
> =
  T extends BetterThrowInfer<any, infer TInstances, any>
    ? Pick<TInstances, K>[K]
    : never;

export type ErrorObjects<
  T extends BetterThrowInfer,
  K extends ErrorCodes<T> = ErrorCodes<T>,
> =
  T extends BetterThrowInfer<any, any, infer TObjects>
    ? Pick<TObjects, K>[K]
    : never;

export function betterthrow<TKind extends string = "">(
  kind?: validKeyword<TKind, "class kind">,
): ClassBuilderPrefix<TKind extends "" ? null : TKind> {
  return new ClassBuilderPrefix({
    kind: kind || null,
    prefix: "",
    data: undefined,
    errors: [],
    messages: undefined,
    json: true,
    props: undefined,
  });
}

export function group(): GroupBuilderContext<"">;
export function group<TPrefix extends string>(
  prefix: TPrefix,
): GroupBuilderContext<TPrefix>;
export function group<TPrefix extends string = "">(
  prefix?: TPrefix,
): GroupBuilderContext<TPrefix> {
  return new GroupBuilderContext({
    prefix: prefix || "",
    errors: [],
    data: {},
  });
}

export function error<TCode extends string>(
  code: validKeyword<TCode, "error code">,
): ErrorBuilderContext<TCode, { message: string }>;
export function error<TCode extends string, TMessage extends string>(
  code: validKeyword<TCode, "error code">,
  message: nonEmptyString<TMessage>,
): ErrorBuilderContext<TCode, { message?: string }>;
export function error<TCode extends string>(
  code: validKeyword<TCode, "error code">,
  message?: string,
): ErrorBuilderContext<TCode, { message?: string }> {
  return new ErrorBuilderContext({
    code,
    message:
      typeof message === "string" && message !== "" ? message : undefined,
    chain: undefined,
  });
}

export const RESERVED_WORDS = Object.freeze([
  "__proto__",
  "prototype",
  "constructor",
  "hasOwnProperty",
  "isPrototypeOf",
  "propertyIsEnumerable",
  "toLocaleString",
  "toString",
  "valueOf",
  "name",
  "message",
  "cause",
  "stack",
  "toJSON",
  "toPlainObject",
  "kind",
  "code",
] as const);

const INTERNAL = Symbol("betterthrow/internal");
const INFER = Symbol("betterthrow/infer");

const DEFAULT_MESSAGE = "No error message";

abstract class BetterThrowError extends Error {
  declare code: string;
  declare kind: string | null;

  constructor(message: string, cause?: unknown) {
    super(message, cause === undefined ? undefined : { cause });
  }

  [ResultLikeSymbol](): ResultLikeUnion<never, this> {
    return { ok: false, value: this };
  }

  toPlainObject(): PlainObject<this> {
    const { name, message, cause, stack, kind, code, ...ctx } = this;

    return { kind, code, message, ...ctx } as PlainObject<this>;
  }
}

(BetterThrowError.prototype as any).toJSON = function toJSON() {
  return {};
};

type INFER = typeof INFER;
type RESERVED_WORDS = (typeof RESERVED_WORDS)[number];

type BaseContext = Record<string, any>;

type ErrorMap = Record<string, ErrorInfer>;
type ErrorDefs = readonly [ErrorDefinitions, ...ErrorDefinitions[]];

interface ErrorDefinitions<TErrMap extends ErrorMap = any> {
  [INFER]: TErrMap;
  [INTERNAL](this: this): readonly ErrorSettings[];
}

interface ErrorInfer<
  TKind extends string | null = any,
  TCode extends string = any,
  TCtx extends BaseContext = any,
  TData extends BaseContext = any,
  TMessage extends { message?: string } = any,
  TStatic extends string = any,
  TStrict extends BaseContext = {},
  TReadonly extends boolean = true,
> {
  kind: TKind;
  code: TCode;
  context: TCtx;
  data: TData;
  message: TMessage;
  static: TStatic;
  strict: TStrict;
  readonly: TReadonly;
  blank: { [K in keyof TCtx]?: never };
}

interface BetterThrowInfer<
  TCodes extends string = any,
  TInstances extends Record<string, BaseContext> = any,
  TObjects extends Record<string, BaseContext> = any,
> {
  [INFER]: {
    codes: TCodes;
    instances: TInstances;
    objects: TObjects;
  };
}

type MessageOption<TCtx = any> = string | ((ctx: TCtx) => string);
type MessageResolver = (ctx: BaseContext, input: string | undefined) => string;
type MessagesSetting =
  | { type: "function"; message: (ctx: BaseContext) => string }
  | { type: "string"; message: string }
  | { type: "object"; message: Record<string, MessageOption> };

type DataOption = BaseContext | (() => BaseContext);
type DataChain = readonly DataOption[];
type DataAssigner = (ctx: BaseContext | undefined) => BaseContext;

type JsonFormatFn<TErrMap extends ErrorMap> = (
  error: BetterThrowError & InstanceProps<TErrMap[keyof TErrMap]>,
) => unknown;

interface ClassSettings {
  kind: string | null;
  prefix: string;
  data: BaseContext | (() => BaseContext) | undefined;
  errors: readonly ErrorDefinitions[];
  messages: MessagesSetting | undefined;
  json: JsonFormatFn<any> | boolean;
  props: readonly string[] | undefined;
}

interface GroupSettings {
  prefix: string;
  errors: readonly ErrorDefinitions[];
  data: BaseContext | (() => BaseContext) | undefined;
}

interface ErrorSettings {
  code: string;
  message: string | undefined;
  chain: DataChain | undefined;
}

type ConstructContext<TErr extends ErrorInfer> = pretty<
  TErr["context"] & TErr["message"] & TErr["strict"] & { cause?: unknown }
>;

type MessageContext<TErrMap extends ErrorMap> = {
  [K in keyof TErrMap]: InstanceProps<TErrMap[K]>;
}[keyof TErrMap];

type BlankContext<TErrMap extends ErrorMap> = unionToIntersection<
  TErrMap[keyof TErrMap]["blank"]
>;

type InstanceTypes<TErrMap extends ErrorMap> = {
  [K in keyof TErrMap]: BetterThrowError & InstanceProps<TErrMap[K]>;
};

type InstanceProps<TErr extends ErrorInfer> = pretty<
  {
    kind: TErr["kind"];
    code: TErr["code"];
  } & mergeToData<TErr["context"], TErr["data"]>
>;

type ConstructArgs<TErr extends ErrorInfer> =
  Partial<ConstructContext<TErr>> extends ConstructContext<TErr>
    ? [params?: ConstructContext<TErr>]
    : [params: ConstructContext<TErr>];

type StaticProps<TErrMap extends ErrorMap> = pretty<
  {
    [TCode in keyof TErrMap & string as toPascalCase<
      TErrMap[TCode]["static"]
    >]: {
      new (
        ...args: ConstructArgs<TErrMap[TCode]>
      ): BetterThrowError & InstanceProps<TErrMap[TCode]>;
    };
  } & {
    readonly kind: TErrMap[keyof TErrMap]["kind"];
    readonly codes: readonly (keyof TErrMap & string)[];
  } & BetterThrowInfer<
      keyof TErrMap & string,
      InstanceTypes<TErrMap>,
      {
        [K in keyof TErrMap]: PlainObject<InstanceProps<TErrMap[K]>>;
      }
    >
>;

type PlainObject<T extends BaseContext> = pretty<
  Omit<T, ResultLikeSymbol | Exclude<RESERVED_WORDS, "code" | "message">>
>;

/**
 * @TODO
 */
class ClassBuilderBuild<TErrMap extends ErrorMap> {
  constructor(protected settings: ClassSettings) {}

  /**
   * ## Build
   *
   * @TODO
   */
  build({ classNames = true }: { classNames?: boolean } = {}): {
    new <TCode extends keyof TErrMap = keyof TErrMap>(
      params: { code: TCode } & ConstructContext<TErrMap[TCode]>,
    ): InstanceTypes<TErrMap>[TCode];
  } & StaticProps<TErrMap> {
    const { kind, prefix, errors, data, props, json, messages } = this.settings;

    const baseClassName = kind
      ? getClassName(toPascalCase(kind))
      : "BetterThrowCustomError";

    const BetterThrowCustomError = class extends BetterThrowError {
      static kind = kind;
      declare static codes: readonly string[];

      static {
        if (classNames) {
          Object.defineProperty(this, "name", {
            value: baseClassName,
          });
        }
      }

      constructor(input: BaseContext | typeof INTERNAL, context: BaseContext) {
        if (input !== INTERNAL) {
          const TargetClass = classes[input.code];

          if (!TargetClass) {
            throw new Error(
              "BetterThrow: Invalid error construction, no error with code " +
                `${String(input.code)} exists on class '${kind}'`,
            );
          }

          return new TargetClass(input);
        }

        const { message, cause, ...ctx } = context;

        super(context.message, cause);

        Object.assign(this, ctx);
      }

      declare toJSON: (this: any) => any;
    };

    if (json === true) {
      BetterThrowCustomError.prototype.toJSON = toJSON;
    } else if (typeof json === "function") {
      BetterThrowCustomError.prototype.toJSON = function toJSON(
        this: InstanceType<typeof BetterThrowCustomError>,
      ) {
        return json(this);
      };
    }

    const codes = new Set<string>();
    const classes: Record<string, new (params?: any) => any> = {};
    const baseClassKey = baseClassName.toLowerCase().endsWith("error")
      ? baseClassName.slice(0, -5)
      : baseClassName;

    const filter = createContextFilter(props);

    for (const error of errors.flatMap(getErrorSettings)) {
      const code = prefix ? `${prefix}_${error.code}` : error.code;

      if (codes.has(code)) {
        throw new Error(
          `BetterThrow: Duplicate error code '${code}' on class ` +
            `'${kind}', error codes must be unique`,
        );
      }

      codes.add(code);

      const subclassKey = toPascalCase(error.code);

      if ((BetterThrowCustomError as any)[subclassKey]) {
        throw new Error(
          `BetterThrow: Duplicate class name '${subclassKey}' on class ` +
            `${kind}, class names must be unique`,
        );
      }

      const resolve = createContextResolver(
        kind,
        code,
        data,
        messages,
        filter,
        error.chain,
        error.message,
      );

      const BetterThrowCustomCodedError = class extends BetterThrowCustomError {
        static {
          if (classNames) {
            Object.defineProperty(this, "name", {
              value: getClassName(`${baseClassKey}${subclassKey}`),
            });
          }
        }

        constructor(ctx: BaseContext | undefined) {
          super(INTERNAL, resolve(ctx));
        }
      };

      classes[code] = BetterThrowCustomCodedError;
      (BetterThrowCustomError as any)[subclassKey] =
        BetterThrowCustomCodedError;
    }

    BetterThrowCustomError.codes = Object.freeze([...codes]);

    return BetterThrowCustomError as any;
  }
}

/**
 * @TODO
 */
class ClassBuilderTypes<
  TErrMap extends ErrorMap,
> extends ClassBuilderBuild<TErrMap> {
  /**
   * ## Types
   *
   * @TODO
   */
  types<
    TInput extends "exact" | "extended",
    TOutput extends "exact" | "extended",
  >(
    this: ClassBuilderTypes<TErrMap>,
    types: { input?: TInput; output?: TOutput },
  ): ClassBuilderBuild<{
    [K in keyof TErrMap]: ErrorInfer<
      TErrMap[K]["kind"],
      TErrMap[K]["code"],
      TErrMap[K]["context"],
      TOutput extends "extended"
        ? pretty<
            TErrMap[K]["data"] &
              Omit<BlankContext<TErrMap>, keyof TErrMap[K]["data"]>
          >
        : TErrMap[K]["data"],
      TErrMap[K]["message"],
      TErrMap[K]["static"],
      TInput extends "extended"
        ? pretty<Omit<BlankContext<TErrMap>, keyof TErrMap[K]["context"]>>
        : TErrMap[K]["strict"]
    >;
  }>;
  types(this: ClassBuilderTypes<TErrMap>): ClassBuilderBuild<any> {
    return new ClassBuilderBuild(this.settings);
  }
}

class ClassBuilderFilter<
  TErrMap extends ErrorMap,
> extends ClassBuilderTypes<TErrMap> {
  /**
   * ## Filter
   *
   * @TODO
   */
  filter(
    this: ClassBuilderFilter<TErrMap>,
    filter: Record<keyof BlankContext<TErrMap>, true>,
  ): ClassBuilderTypes<TErrMap> {
    return new ClassBuilderTypes({
      ...this.settings,
      props: Object.keys(filter).filter(notReservedWord),
    });
  }
}

/**
 * @TODO
 */
class ClassBuilderJson<
  TErrMap extends ErrorMap,
> extends ClassBuilderFilter<TErrMap> {
  /**
   * ## JSON
   *
   * @TODO
   */
  json(
    this: ClassBuilderJson<TErrMap>,
    enabled: boolean,
  ): ClassBuilderFilter<TErrMap>;
  json(
    this: ClassBuilderJson<TErrMap>,
    formatter: JsonFormatFn<TErrMap>,
  ): ClassBuilderFilter<TErrMap>;
  json(
    this: ClassBuilderJson<TErrMap>,
    json: boolean | JsonFormatFn<TErrMap>,
  ): ClassBuilderFilter<TErrMap> {
    return new ClassBuilderFilter({ ...this.settings, json });
  }
}

/**
 * @TODO
 */
class ClassBuilderMessages<
  TErrMap extends ErrorMap,
> extends ClassBuilderJson<TErrMap> {
  /**
   * ## Messages
   *
   * @TODO
   */
  messages<
    const TMsgs extends {
      readonly [K in keyof TErrMap & string]?: MessageOption<
        Readonly<InstanceProps<TErrMap[K]>>
      >;
    },
  >(
    this: ClassBuilderMessages<TErrMap>,
    message: TMsgs,
  ): ClassBuilderJson<{
    [K in keyof TErrMap]: ErrorInfer<
      TErrMap[K]["kind"],
      TErrMap[K]["code"],
      TErrMap[K]["context"],
      TErrMap[K]["data"],
      K extends keyof TMsgs ? { message?: string } : TErrMap[K]["message"],
      TErrMap[K]["static"]
    >;
  }>;
  messages(
    this: ClassBuilderMessages<TErrMap>,
    messages: (ctx: Readonly<MessageContext<TErrMap>>) => string,
  ): ClassBuilderJson<{
    [K in keyof TErrMap]: ErrorInfer<
      TErrMap[K]["kind"],
      TErrMap[K]["code"],
      TErrMap[K]["context"],
      TErrMap[K]["data"],
      { message?: string },
      TErrMap[K]["static"]
    >;
  }>;
  messages<TMessage extends string>(
    this: ClassBuilderMessages<TErrMap>,
    messages: nonEmptyString<TMessage>,
  ): ClassBuilderJson<{
    [K in keyof TErrMap]: ErrorInfer<
      TErrMap[K]["kind"],
      TErrMap[K]["code"],
      TErrMap[K]["context"],
      TErrMap[K]["data"],
      { message?: string },
      TErrMap[K]["static"]
    >;
  }>;
  messages(
    this: ClassBuilderMessages<TErrMap>,
    messages: MessageOption | Record<string, MessageOption>,
  ): ClassBuilderJson<any> {
    return new ClassBuilderJson({
      ...this.settings,
      messages: this.getMessagesSetting(messages),
    });
  }

  private getMessagesSetting(
    setting:
      | Record<string, MessageOption | undefined>
      | MessageOption
      | undefined,
  ): MessagesSetting | undefined {
    switch (typeof setting) {
      case "function":
        return { type: "function", message: setting };

      case "string":
        return { type: "string", message: setting };

      case "object":
        if (!setting || Array.isArray(setting)) {
          return;
        }

        const message = Object.fromEntries(
          Object.entries(setting).filter(
            ([, option]) =>
              typeof option === "function" || typeof option === "string",
          ),
        ) as Record<string, MessageOption>;

        return { message, type: "object" };
    }
  }
}

/**
 * @TODO
 */
class ClassBuilderErrors<
  TKind extends string | null,
  TPrefix extends string,
  TCtx extends BaseContext,
  TData extends BaseContext,
> {
  constructor(protected settings: ClassSettings) {}

  /**
   * ## Errors
   *
   * @TODO
   */
  errors<TErrs extends ErrorDefs>(
    ...errors: TErrs
  ): ClassBuilderMessages<{
    [K in keyof toErrMap<TErrs> & string as toPrefixed<TPrefix, K>]: ErrorInfer<
      TKind,
      toPrefixed<TPrefix, K>,
      pretty<
        mergeToContext<
          overwrite<TCtx, toErrMap<TErrs>[K]["context"]>,
          overwrite<TData, toErrMap<TErrs>[K]["data"]>
        >
      >,
      pretty<overwrite<TData, toErrMap<TErrs>[K]["data"]>>,
      toErrMap<TErrs>[K]["message"],
      toErrMap<TErrs>[K]["static"]
    >;
  }> {
    return new ClassBuilderMessages({ ...this.settings, errors });
  }
}

/**
 * @TODO
 */
class ClassBuilderData<
  TKind extends string | null,
  TPrefix extends string,
  TCtx extends BaseContext,
> extends ClassBuilderErrors<TKind, TPrefix, TCtx, {}> {
  /**
   * ## Data
   *
   * @TODO
   */
  data<const TData extends BaseContext>(
    data: (TData & validObjectKeys<TData, "class", "data">) | (() => TData),
  ): ClassBuilderErrors<
    TKind,
    TPrefix,
    mergeToContext<TCtx, validObjectKeys<TData, "class", "data">>,
    validObjectKeys<TData, "class", "data">
  > {
    return new ClassBuilderErrors({ ...this.settings, data });
  }
}

/**
 * @TODO
 */
class ClassBuilderContext<
  TKind extends string | null,
  TPrefix extends string,
> extends ClassBuilderData<TKind, TPrefix, {}> {
  /**
   * ## Context
   *
   * @TODO
   */
  context<TCtx extends BaseContext = {}>(): ClassBuilderData<
    TKind,
    TPrefix,
    validObjectKeys<TCtx, "class", "context">
  > {
    return new ClassBuilderData(this.settings);
  }
}

/**
 * @TODO
 */
class ClassBuilderPrefix<
  TKind extends string | null,
> extends ClassBuilderContext<TKind, ""> {
  /**
   * ## Prefix
   *
   * @TODO
   */
  prefix<TPrefix extends string>(
    prefix: TPrefix,
  ): ClassBuilderContext<TKind, TPrefix> {
    return new ClassBuilderContext({ ...this.settings, prefix });
  }
}

/**
 * ## Group Definition
 *
 * @TODO
 */
class GroupDefinition<TErrMap extends ErrorMap>
  implements ErrorDefinitions<TErrMap>
{
  declare [INFER]: TErrMap;

  constructor(protected settings: GroupSettings) {}

  [INTERNAL](): readonly ErrorSettings[] {
    const { prefix, errors, data } = this.settings;

    return mergeErrorSettings(prefix, data, errors.flatMap(getErrorSettings));
  }
}

/**
 * @TODO
 */
class GroupBuilderErrors<
  TPrefix extends string,
  TCtx extends BaseContext,
  TData extends BaseContext,
> {
  constructor(protected settings: GroupSettings) {}

  /**
   * ## Errors
   *
   * @TODO
   */
  errors<TErrs extends ErrorDefs>(
    ...errors: TErrs
  ): GroupDefinition<{
    [K in keyof toErrMap<TErrs> & string as toPrefixed<TPrefix, K>]: ErrorInfer<
      never,
      toPrefixed<TPrefix, K>,
      pretty<
        mergeToContext<
          overwrite<TCtx, toErrMap<TErrs>[K]["context"]>,
          overwrite<TData, toErrMap<TErrs>[K]["data"]>
        >
      >,
      pretty<overwrite<TData, toErrMap<TErrs>[K]["data"]>>,
      toErrMap<TErrs>[K]["message"],
      toPrefixed<TPrefix, K>
    >;
  }> {
    return new GroupDefinition({ ...this.settings, errors });
  }
}

/**
 * @TODO
 */
class GroupBuilderData<
  TPrefix extends string,
  TCtx extends BaseContext,
> extends GroupBuilderErrors<TPrefix, TCtx, {}> {
  /**
   * ## Data
   *
   * @TODO
   */
  data<const TData extends BaseContext>(
    data:
      | (TData & validObjectKeys<TData, "group", "data", TPrefix>)
      | (() => TData),
  ): GroupBuilderErrors<
    TPrefix,
    mergeToContext<TCtx, validObjectKeys<TData, "group", "data", TPrefix>>,
    validObjectKeys<TData, "group", "data", TPrefix>
  > {
    return new GroupBuilderErrors({ ...this.settings, data });
  }
}

class GroupBuilderContext<TPrefix extends string> extends GroupBuilderData<
  TPrefix,
  {}
> {
  /**
   * ## Context
   *
   * @TODO
   */
  context<TCtx extends BaseContext = {}>(): GroupBuilderData<
    TPrefix,
    validObjectKeys<TCtx, "group", "context", TPrefix>
  > {
    return new GroupBuilderData(this.settings);
  }
}

/**
 * ## Error Definition
 *
 * @TODO
 */
class ErrorDefinition<TErrMap extends ErrorMap>
  implements ErrorDefinitions<TErrMap>
{
  declare [INFER]: TErrMap;

  constructor(protected settings: ErrorSettings) {}

  [INTERNAL](): [ErrorSettings] {
    return [this.settings];
  }
}

class ErrorBuilderData<
  TCode extends string,
  TCtx extends BaseContext,
  TMessage extends { message?: string },
> extends ErrorDefinition<{
  [K in TCode]: ErrorInfer<
    never,
    TCode,
    TCtx,
    {} /** @TODO data */,
    TMessage,
    TCode
  >;
}> {
  /**
   * ## Data
   *
   * @TODO
   */
  data<const TData extends BaseContext>(
    data:
      | (TData & validObjectKeys<TData, "error", "data", TCode>)
      | (() => TData),
  ): ErrorDefinition<{
    [K in TCode]: ErrorInfer<
      never,
      TCode,
      mergeToContext<TCtx, validObjectKeys<TData, "error", "data", TCode>>,
      validObjectKeys<TData, "error", "data", TCode>,
      TMessage,
      TCode
    >;
  }> {
    return new ErrorDefinition({ ...this.settings, chain: [data] });
  }
}

class ErrorBuilderContext<
  TCode extends string,
  TMessage extends { message?: string },
> extends ErrorBuilderData<TCode, {}, TMessage> {
  /**
   * ## Context
   *
   * @TODO
   */
  context<TCtx extends BaseContext = {}>(): ErrorBuilderData<
    TCode,
    validObjectKeys<TCtx, "error", "context", TCode>,
    TMessage
  > {
    return new ErrorBuilderData(this.settings);
  }
}

function createContextResolver(
  kind: string | null,
  code: string,
  data: DataOption | undefined,
  messages: MessagesSetting | undefined,
  filter: (ctx: BaseContext) => BaseContext,
  chain: DataChain | undefined,
  message: string | undefined,
): (input: BaseContext | undefined) => BaseContext {
  const assignData = createDataAssigner(mergeDataChain(data, chain));
  const getMessage = createMessageResolver(code, message, messages);

  return (input) => {
    let ctx: BaseContext | undefined;
    let message: string | undefined;
    let cause: unknown | undefined;

    if (input) {
      ctx = filter(input);
      cause = input.cause;
      message = input.message;
    }

    ctx = assignData(ctx);
    ctx.kind = kind;
    ctx.code = code;
    ctx.message = getMessage(ctx, message);
    ctx.cause = cause;

    return ctx;
  };
}

function createContextFilter(
  props: readonly string[] | undefined,
): (ctx: BaseContext) => BaseContext {
  if (!props) {
    return omitReservedProps;
  }

  return (ctx) => {
    const output: BaseContext = {};

    for (const key of props) {
      if (ctx[key] !== undefined) {
        output[key] = ctx[key];
      }
    }

    return output;
  };
}

function createDataAssigner(chain: DataChain | undefined): DataAssigner {
  if (!chain) {
    return (ctx) => ctx || {};
  }

  if (chain.some((part) => typeof part === "function")) {
    return (ctx) =>
      ctx === undefined
        ? resolveDataChain(chain)
        : assignDataToContext(ctx, resolveDataChain(chain));
  }

  const data = resolveDataChain(chain);
  const keys = Object.keys(data);

  return (ctx) => (ctx ? assignDataToContext(ctx, data, keys) : { ...data });
}

function createMessageResolver(
  code: string,
  errorMessage: string | undefined,
  setting: MessagesSetting | undefined,
): MessageResolver {
  if (isNonEmptyString(errorMessage)) {
    return (_, input) => (isNonEmptyString(input) ? input : errorMessage);
  }

  if (!setting) {
    return (_, input) => (isNonEmptyString(input) ? input : DEFAULT_MESSAGE);
  }

  const { type, message } = setting;

  switch (type) {
    case "string":
      const resolved = message || DEFAULT_MESSAGE;

      return (_, input) => (isNonEmptyString(input) ? input : resolved);

    case "function":
      return (ctx, input) => {
        if (isNonEmptyString(input)) {
          return input;
        }

        const resolved = message(ctx);

        if (isNonEmptyString(resolved)) {
          return resolved;
        }

        return DEFAULT_MESSAGE;
      };

    case "object":
      const option = message[code];

      switch (typeof option) {
        case "string":
          return createMessageResolver(code, option, undefined);

        case "function":
          return createMessageResolver(code, undefined, {
            type: "function",
            message: option,
          });

        default:
          return createMessageResolver(code, undefined, undefined);
      }
  }
}

function assignDataToContext(
  ctx: BaseContext,
  data: BaseContext,
  keys = Object.keys(data),
): BaseContext {
  for (const key of keys) {
    if (ctx[key] === undefined) {
      ctx[key] = data[key];
    }
  }

  return ctx;
}

function resolveDataChain(chain: DataChain): BaseContext {
  return omitReservedProps(Object.assign({}, ...chain.map(resolveDataOption)));
}

function resolveDataOption(data: DataOption): BaseContext {
  return typeof data === "function" ? data() : data;
}

function mergeErrorSettings(
  prefix: string,
  data: BaseContext | (() => BaseContext) | undefined,
  settings: readonly ErrorSettings[],
): readonly ErrorSettings[] {
  if (!prefix && !data) {
    return settings;
  }

  return settings.map(({ code, message, chain }) => ({
    message,
    code: prefix ? `${prefix}_${code}` : code,
    chain: mergeDataChain(data, chain),
  }));
}

function mergeDataChain(
  data: BaseContext | (() => BaseContext) | undefined,
  chain: readonly (BaseContext | (() => BaseContext))[] | undefined,
): readonly (BaseContext | (() => BaseContext))[] | undefined {
  if (data && chain) {
    if (typeof data === "object" && typeof chain[0] === "object") {
      return [{ ...data, ...chain[0] }, ...chain.slice(1)];
    }

    return [data, ...chain];
  }

  return data ? [data] : chain;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value !== "";
}

function omitReservedProps({
  __proto__,
  prototype,
  constructor,
  hasOwnProperty,
  isPrototypeOf,
  propertyIsEnumerable,
  toLocaleString,
  toString,
  valueOf,
  name,
  message,
  cause,
  stack,
  toJSON,
  toPlainObject,
  code,
  ...context
}: BaseContext): BaseContext {
  return context;
}

function getClassName(name: string): string {
  return name.toLowerCase().endsWith("error") ? name : `${name}Error`;
}

function getErrorSettings<T extends ErrorDefinitions>(
  errors: T,
): readonly ErrorSettings[] {
  return errors[INTERNAL]();
}

function notReservedWord(value: string): boolean {
  return !RESERVED_WORDS.includes(value as any);
}

function toJSON(this: BetterThrowError): BaseContext {
  return this.toPlainObject();
}

function toPascalCase(code: string): string {
  return code.toLowerCase().split("_").map(toCapitalized).join("");
}

function toCapitalized(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

type toErrMap<TErrs extends ErrorDefs> = unionToIntersection<
  TErrs[number][INFER]
>;

type mergeToContext<TCtx extends BaseContext, TData extends BaseContext> = {
  [K in keyof TCtx & keyof TData]?: TCtx[K];
} & Omit<TCtx, keyof TData>;

type mergeToData<TCtx extends BaseContext, TData extends BaseContext> = {
  [K in keyof TCtx & keyof TData]: Exclude<TCtx[K], undefined> | TData[K];
} & Omit<TCtx, keyof TData> &
  Omit<TData, keyof TCtx>;

type toPrefixed<
  TPrefix extends string,
  TCode extends string,
> = TPrefix extends "" ? TCode : `${TPrefix}_${TCode}`;

type toPascalCase<T extends string> = T extends `${infer TWord}_${infer Rest}`
  ? `${Capitalize<Lowercase<TWord>>}${toPascalCase<Rest>}`
  : Capitalize<Lowercase<T>>;

type validKeyword<
  T extends string,
  MTarget extends "class kind" | "class prefix" | "group prefix" | "error code",
> = T extends `${string} ${string}`
  ? `BetterThrow: ${Capitalize<MTarget>} '${T}' must not contain spaces.`
  : nonEmptyString<T>;

type nonEmptyString<T extends string> = T extends "" ? never : T;

type validObjectKeys<
  TCtx extends BaseContext,
  MTarget extends "class" | "group" | "error",
  MObject extends "context" | "data",
  MName extends string = "",
> = pretty<{
  [K in keyof TCtx as K extends RESERVED_WORDS
    ? `BetterThrow: '${K}' is reserved and can't be used as a ${MObject} property (on ${MTarget}${getNameMessage<MName>}).`
    : K extends symbol
      ? `BetterThrow: Symbols can't be used as a ${MObject} property (on ${MTarget}${getNameMessage<MName>}).`
      : K]: K extends RESERVED_WORDS | symbol ? never : TCtx[K];
}>;

type getNameMessage<MName extends string> = MName extends ""
  ? ""
  : ` '${MName}'`;

type pretty<T> = {
  -readonly [K in keyof T]: T[K];
} & {};

type overwrite<TBase extends BaseContext, TExt extends BaseContext> = Omit<
  TBase,
  keyof TExt
> &
  TExt;

type unionToIntersection<TUnion> = (
  TUnion extends any ? (union: TUnion) => any : never
) extends (intersection: infer TIntersection extends Record<string, any>) => any
  ? TIntersection
  : never;

const HttpError = betterthrow("http")
  .context<{
    method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    pathname: string;
  }>()
  .errors(
    group()
      .context<{ username?: string }>()
      .data({ source: "client" })
      .errors(
        error("bad_request")
          .context<{ input?: unknown }>()
          .data({ status: 400 }),
        error("unauthorized").data({ status: 401 }),
        error("forbidden").data({ status: 403 }),
        error("not_found").data({ status: 404 }),
      ),
    group()
      .data({ source: "server" })
      .errors(
        error("internal_server_error", "Server error").data({ status: 500 }),
        error("bad_gateway", "Bad Gateway").data({ status: 502 }),
        error("service_unavailable", "Service unavailable").data({
          status: 503,
        }),
      ),
  )
  .messages((err) => `HTTP Error ${err.status} (${err.code})`)
  .json((err) => ({
    ...err.toPlainObject(),
    redirectTo: err.status < 500 ? "home_page" : "error_page",
  }))
  .build();

// Example 1 - Bad Request
const badRequest = new HttpError({
  code: "bad_request",
  method: "GET",
  pathname: "/bad/request",
  username: "example",
  input: "some junk input",
});

badRequest satisfies {
  message: string;
  kind: "http";
  code: "bad_request";
  source: "client";
  status: 400;
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  pathname: string;
  username?: string;
  input?: unknown;
};

// Example 2 - Server Error
const serverError = new HttpError.InternalServerError({
  method: "POST",
  pathname: "/server/error",
});

serverError satisfies {
  message: string;
  kind: "http";
  code: "internal_server_error";
  source: "server";
  status: 500;
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  pathname: string;
};
