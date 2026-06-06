export interface PackageMetadata {
    scripts: Record<string, string>;
}
export declare function readPackageMetadata(rootDir: string): PackageMetadata;
