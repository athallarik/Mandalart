/** A query gated on the profile is loading until the profile has settled too. */
export const dependentLoading = (profileQuery, query) => Boolean(profileQuery.isPending || query.isLoading)
