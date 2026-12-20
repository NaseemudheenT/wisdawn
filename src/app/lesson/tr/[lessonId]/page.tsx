import { lessonRoute } from "@/components/courses/lesson-route";

const route = lessonRoute("tr");
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
