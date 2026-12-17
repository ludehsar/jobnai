// SST links expose only some properties (e.g. a bucket's `name`). Add `arn`, so
// apps can read `Resource.MyBucket.arn`. Built-in properties and permissions are kept.
// To cover another component that has an `arn`, add it to the list.
for (const component of [sst.aws.Bucket, sst.aws.Function]) {
  const getLink = component.prototype.getSSTLink;

  sst.Linkable.wrap<sst.aws.Bucket | sst.aws.Function>(component, (resource) => {
    const link = getLink.call(resource as any);
    return { ...link, properties: { ...link.properties, arn: resource.arn } };
  });
}

export {};
