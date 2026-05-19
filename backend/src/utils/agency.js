// Normalize agency id whether populate returned a document or raw ObjectId
export const getAgencyId = (user) => {
  const agency = user?.agency;
  return agency?._id ?? agency;
};
