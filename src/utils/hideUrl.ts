export function hideUrl(url: string): string {
  // Masks content between "/object/sign/" and "?token="
  return url.replace(/(\/object\/sign\/)[^?]+(\?token=).+/, '$1****$2****');
}
